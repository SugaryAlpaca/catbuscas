import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL não configurada.");

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const now = new Date();
  const auditDays = Number(process.env.RETENTION_AUDIT_DAYS ?? "180");
  if (!Number.isInteger(auditDays) || auditDays < 30 || auditDays > 3650) {
    throw new Error("RETENTION_AUDIT_DAYS deve estar entre 30 e 3650.");
  }
  const auditCutoff = new Date(now.getTime() - auditDays * 24 * 60 * 60 * 1000);
  const [sessions, tokens, buckets, audits] = await db.$transaction([
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.accountToken.deleteMany({ where: { OR: [{ expiresAt: { lt: now } }, { consumedAt: { not: null } }] } }),
    db.rateLimitBucket.deleteMany({ where: { resetAt: { lt: now } } }),
    db.auditLog.deleteMany({ where: { createdAt: { lt: auditCutoff } } }),
  ]);
  console.log(JSON.stringify({
    sessionsDeleted: sessions.count,
    accountTokensDeleted: tokens.count,
    rateLimitBucketsDeleted: buckets.count,
    auditLogsDeleted: audits.count,
    auditRetentionDays: auditDays,
  }));
}

main().catch((error) => { console.error("retention cleanup failed", error); process.exitCode = 1; })
  .finally(async () => { await db.$disconnect(); });
