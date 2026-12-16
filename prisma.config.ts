import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads .env on its own. Variables that are already set win.
try {
  process.loadEnvFile();
} catch {
  // No .env file, e.g. in CI or inside the container
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Optional here so that `prisma generate` works without a database
    url: process.env.DATABASE_URL ?? "",
  },
});
