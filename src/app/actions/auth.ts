"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit } from "@/lib/rate-limit";
import { issueAccountToken } from "@/lib/account-tokens";
import { createSession, destroySession, getCurrentUser } from "@/lib/session";
import { loginSchema, requestAccessSchema, type FormState } from "@/lib/validation";

const GENERIC_LOGIN_ERROR = "E-mail ou senha inválidos.";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("login", 10, 15 * 60);
  if (!limit.allowed) {
    return { message: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { message: GENERIC_LOGIN_ERROR };
  const { email, password } = parsed.data;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    await burnPasswordCheck(password);
    await audit("LOGIN_FAILED");
    return { message: GENERIC_LOGIN_ERROR };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    await audit("LOGIN_FAILED", user.id);
    return { message: GENERIC_LOGIN_ERROR };
  }

  if (!user.emailVerifiedAt) {
    await audit("LOGIN_BLOCKED_UNVERIFIED", user.id);
    return { message: "Confirme seu e-mail pelo link enviado antes de entrar." };
  }

  if (user.status !== "APPROVED") {
    await audit("LOGIN_BLOCKED_STATUS", user.id, user.status);
    const messages = {
      PENDING: "Sua solicitação ainda está em análise pela equipe administrativa.",
      REJECTED: "Sua solicitação de acesso não foi aprovada.",
      SUSPENDED: "Esta conta está suspensa. Entre em contato com a administração.",
    } as const;
    return { message: messages[user.status as keyof typeof messages] };
  }

  await createSession(user.id);
  await audit("LOGIN_SUCCESS", user.id);
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await audit("LOGOUT", user.id);
  redirect("/login");
}

const REQUEST_RECEIVED: FormState = {
  ok: true,
  message: "Solicitação recebida. Se o endereço puder ser utilizado, enviaremos um link de confirmação. Confira também a caixa de spam ou solicite o reenvio na página de confirmação.",
};

export async function requestAccessAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("access-request", 5, 60 * 60);
  if (!limit.allowed) {
    return { message: "Muitas solicitações deste endereço. Tente novamente mais tarde." };
  }

  const parsed = requestAccessSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    purpose: formData.get("purpose"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Revise os campos destacados.",
    };
  }
  const { name, email, purpose, password } = parsed.data;
  const passwordHash = await hashPassword(password);

  try {
    const created = await db.user.create({
      data: { name, email, purpose, passwordHash, status: "PENDING", role: "USER" },
      select: { id: true, name: true, email: true },
    });
    await audit("ACCESS_REQUESTED", created.id);
    try {
      await issueAccountToken(created, "VERIFY_EMAIL");
    } catch (error) {
      console.error("verification email failed", error);
      return {
        message: "Sua solicitação foi registrada, mas não conseguimos enviar o e-mail de confirmação. A equipe técnica foi avisada; tente solicitar o reenvio mais tarde.",
      };
    }
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
      throw error;
    }
  }
  return REQUEST_RECEIVED;
}
