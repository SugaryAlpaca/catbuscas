import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

/**
 * Limite persistente entre instâncias. O proxy de hospedagem deve sobrescrever
 * x-real-ip ou acrescentar o IP real ao fim de x-forwarded-for. Nunca aceite
 * esses cabeçalhos de clientes que conseguem alcançar o Node diretamente.
 */
export async function checkRateLimit(
  scope: "login" | "access-request",
  maxAttempts: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const incoming = await headers();
  const realIp = incoming.get("x-real-ip")?.trim();
  const forwarded = incoming.get("x-forwarded-for");
  const forwardedIp = forwarded?.split(",").at(-1)?.trim();
  const ip = realIp || forwardedIp || "local-unknown";

  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("AUTH_SECRET ausente ou inválida para rate limiting.");
  }
  const key = createHmac("sha256", secret || "development-rate-limit-secret")
    .update(`${scope}:${ip}`)
    .digest("hex");

  const now = new Date();
  const proposedReset = new Date(now.getTime() + windowSeconds * 1000);
  await db.rateLimitBucket.deleteMany({ where: { resetAt: { lt: now } } });

  const rows = await db.$queryRaw<Array<{ count: number; resetAt: Date }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt", "updatedAt")
    VALUES (${key}, 1, ${proposedReset}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."resetAt" <= ${now} THEN 1
        ELSE "RateLimitBucket"."count" + 1
      END,
      "resetAt" = CASE
        WHEN "RateLimitBucket"."resetAt" <= ${now} THEN ${proposedReset}
        ELSE "RateLimitBucket"."resetAt"
      END,
      "updatedAt" = ${now}
    RETURNING "count", "resetAt"
  `;

  const bucket = rows[0];
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((bucket.resetAt.getTime() - now.getTime()) / 1000),
  );
  return { allowed: bucket.count <= maxAttempts, retryAfterSeconds };
}
