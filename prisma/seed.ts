import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";

// Mantém o mesmo formato de src/lib/password.ts (que é "server-only" e não pode ser importado aqui).
const scrypt = promisify(scryptCb) as (
  p: string, s: Buffer, k: number, o: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;
async function hashPassword(password: string) {
  const N = 2 ** 15, r = 8, p = 1;
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64, { N, r, p, maxmem: 128 * N * r * 2 });
  return ["scrypt", N, r, p, salt.toString("base64"), hash.toString("base64")].join("$");
}

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Administrador";
  if (!email || !password) {
    console.log("SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD não definidos: nenhum administrador criado.");
    return;
  }
  if (password.length < 12) throw new Error("SEED_ADMIN_PASSWORD precisa ter no mínimo 12 caracteres.");

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      // Não sobrescreve a senha de uma conta existente; apenas garante o papel de admin.
      await db.user.update({ where: { email }, data: { role: "ADMIN", status: "APPROVED", emailVerifiedAt: existing.emailVerifiedAt ?? new Date() } });
      console.log(`Usuário existente promovido a ADMIN: ${email}`);
    } else {
      await db.user.create({
        data: { name, email, passwordHash: await hashPassword(password), role: "ADMIN", status: "APPROVED", emailVerifiedAt: new Date(), purpose: "Administrador inicial" },
      });
      console.log(`Administrador criado: ${email}`);
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
