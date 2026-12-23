import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: [".env.local", ".env"] });

// `prisma generate` адреса бази не потрібна. Без неї збірка (наприклад, preview на Vercel без змінних) не падає,
// а міграції, яким база потрібна, самі повідомлять, що DATABASE_URL не задано
const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  ...(url ? { datasource: { url } } : {}),
});
