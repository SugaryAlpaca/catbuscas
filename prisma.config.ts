import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Fallback apenas para permitir `prisma generate` sem banco configurado (CI/build).
    url: process.env.DATABASE_URL ?? "postgresql://user:password@localhost:5432/placeholder",
  },
});
