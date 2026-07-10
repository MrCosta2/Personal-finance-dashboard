import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prisma 7 dropped the Rust query engine in favour of native driver adapters.
// `PrismaPg` wraps the `pg` driver and talks to Postgres directly.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// Next.js hot-reloads modules in development, which would otherwise spawn a new
// PrismaClient (and a new connection pool) on every save until Postgres runs out
// of connections. Caching the instance on `globalThis` keeps a single client
// alive across reloads. In production the module is evaluated once, so the guard
// is a no-op.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
