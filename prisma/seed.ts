import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedSystemCategories } from "./seed/categories";
import { generateFinancialData } from "../src/server/services/demo-data";

// Fixed identity for the local demo user. In development we read the dashboard
// against this user until Clerk-synced users get their own generated data
// (Sprint 2). The clerkId is a sentinel that no real Clerk user will collide
// with.
const DEMO_USER = {
  clerkId: "demo_user",
  email: "demo@financedashboard.dev",
  firstName: "Demo",
  lastName: "User",
};

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const db = new PrismaClient({ adapter });

  try {
    console.log("Seeding system categories...");
    await seedSystemCategories(db);

    console.log("Creating demo user...");
    const user = await db.user.upsert({
      where: { clerkId: DEMO_USER.clerkId },
      update: {},
      create: DEMO_USER,
    });

    console.log("Generating financial data for demo user...");
    await generateFinancialData(db, user.id);

    const [accounts, transactions, budgets] = await Promise.all([
      db.account.count({ where: { userId: user.id } }),
      db.transaction.count({ where: { account: { userId: user.id } } }),
      db.budget.count({ where: { userId: user.id } }),
    ]);

    console.log(
      `Done. Demo user has ${accounts} accounts, ${transactions} transactions, ${budgets} budgets.`,
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
