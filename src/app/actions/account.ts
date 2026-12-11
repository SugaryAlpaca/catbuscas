"use server";

import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { issueAccountToken, consumeAccountToken } from "@/lib/account-tokens";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUser, destroySession } from "@/lib/session";
import { emailSchema, type FormState } from "@/lib/validation";
import { z } from "zod";

const resetSchema = z.object({
  token: z.string().min(40).max(60),
  password: z.string().min(12).max(128),
  confirmPassword: z.string(),
}).refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "As senhas não coincidem." });

export async function requestPasswordResetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("password-reset", 5, 60 * 60);
  if (!limit.allowed) return { message: "Muitas solicitações. Tente novamente mais tarde." };
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { message: "Informe um e-mail válido." };
  const user = await db.user.findUnique({ where: { email: parsed.data }, select: { id: true, name: true, email: true, status: true } });
  if (user && user.status !== "SUSPENDED") {
    try { await issueAccountToken(user, "RESET_PASSWORD"); }
    catch (error) { console.error("password reset email failed", error); }
  }
  return { ok: true, message: "Se houver uma conta elegível para esse e-mail, enviaremos um link de recuperação." };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("password-reset-complete", 10, 60 * 60);
  if (!limit.allowed) return { message: "Muitas tentativas. Tente novamente mais tarde." };
  const parsed = resetSchema.safeParse({
    token: formData.get("token"), password: formData.get("password"), confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { message: "Link inválido ou senha não atende aos requisitos." };
  const token = await consumeAccountToken(parsed.data.token, "RESET_PASSWORD");
  if (!token) return { message: "Este link expirou ou já foi utilizado. Solicite outro." };
  const passwordHash = await hashPassword(parsed.data.password);
  await db.$transaction([
    db.user.update({ where: { id: token.userId }, data: { passwordHash } }),
    db.accountToken.deleteMany({ where: { userId: token.userId, purpose: "RESET_PASSWORD" } }),
    db.session.deleteMany({ where: { userId: token.userId } }),
  ]);
  await audit("PASSWORD_RESET", token.userId);
  return { ok: true, message: "Senha atualizada. Você já pode entrar com a nova senha." };
}


export async function requestVerificationEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("verification-resend", 3, 60 * 60);
  if (!limit.allowed) return { message: "Muitas solicitações. Tente novamente mais tarde." };
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { message: "Informe um e-mail válido." };
  const user = await db.user.findUnique({ where: { email: parsed.data }, select: { id: true, name: true, email: true, emailVerifiedAt: true, status: true } });
  if (user && !user.emailVerifiedAt && user.status !== "SUSPENDED") {
    try {
      await issueAccountToken(user, "VERIFY_EMAIL");
    } catch (error) {
      console.error("verification resend failed", error);
      return { message: "Não conseguimos enviar o e-mail agora. A equipe técnica foi avisada; tente novamente mais tarde." };
    }
  }
  return { ok: true, message: "Se houver uma conta pendente de confirmação para esse e-mail, enviaremos um novo link." };
}

export async function verifyEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await checkRateLimit("email-verification", 10, 60 * 60);
  if (!limit.allowed) return { message: "Muitas tentativas. Tente novamente mais tarde." };
  const raw = formData.get("token");
  if (typeof raw !== "string") return { message: "Link inválido ou expirado." };
  const token = await consumeAccountToken(raw, "VERIFY_EMAIL");
  if (!token) return { message: "Link inválido, expirado ou já utilizado." };
  await db.user.update({ where: { id: token.userId }, data: { emailVerifiedAt: new Date() } });
  await db.accountToken.deleteMany({ where: { userId: token.userId, purpose: "VERIFY_EMAIL" } });
  await audit("EMAIL_VERIFIED", token.userId);
  return { ok: true, message: "E-mail confirmado. Sua solicitação seguirá para análise administrativa." };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Faça login novamente para alterar sua senha." };
  const parsed = z.object({
    currentPassword: z.string().min(1).max(128),
    password: z.string().min(12).max(128),
    confirmPassword: z.string(),
  }).refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"] }).safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { message: "Confira a senha atual e os campos da nova senha (mínimo de 12 caracteres)." };
  const record = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!record || !(await verifyPassword(parsed.data.currentPassword, record.passwordHash))) {
    return { message: "Senha atual incorreta." };
  }
  const passwordHash = await hashPassword(parsed.data.password);
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { passwordHash } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await audit("PASSWORD_CHANGED", user.id);
  await destroySession();
  redirect("/login?senha=alterada");
}
