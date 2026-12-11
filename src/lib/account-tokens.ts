import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { sendAccountEmail, accountEmailTemplate } from "@/lib/email";

export type AccountTokenPurpose = "VERIFY_EMAIL" | "RESET_PASSWORD";

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueAccountToken(user: { id: string; name: string; email: string }, purpose: AccountTokenPurpose) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (purpose === "VERIFY_EMAIL" ? 24 * 60 : 30) * 60 * 1000);
  await db.$transaction([
    db.accountToken.deleteMany({ where: { userId: user.id, purpose } }),
    db.accountToken.create({ data: { tokenHash: tokenHash(token), userId: user.id, purpose, expiresAt } }),
  ]);
  const base = process.env.APP_URL;
  if (!base || !/^https:\/\//i.test(base)) throw new Error("APP_URL HTTPS não configurada.");
  const route = purpose === "VERIFY_EMAIL" ? "/verificar-email" : "/redefinir-senha";
  const url = new URL(route, base);
  url.searchParams.set("token", token);
  const mail = accountEmailTemplate(user.name, url.toString(), purpose === "VERIFY_EMAIL" ? "verify" : "reset");
  await sendAccountEmail({ to: user.email, ...mail });
}

export async function consumeAccountToken(token: string, purpose: AccountTokenPurpose) {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;
  const hash = tokenHash(token);
  const record = await db.accountToken.findUnique({ where: { tokenHash: hash } });
  if (!record || record.purpose !== purpose || record.consumedAt || record.expiresAt <= new Date()) return null;
  const consumed = await db.accountToken.updateMany({
    where: { id: record.id, consumedAt: null, expiresAt: { gt: new Date() } },
    data: { consumedAt: new Date() },
  });
  return consumed.count === 1 ? record : null;
}
