import type { PrismaClient } from "../../src/generated/prisma/client";

// Generates a realistic ~6 months of financial data for one user: a few
// accounts, recurring bills, day-to-day spending, income, and budgets. Reused
// by the seed (demo user) and, later, to bootstrap a real user's demo data.
//
// A seeded PRNG (mulberry32) keeps output deterministic, so re-runs and tests
// produce identical data.

const MONTHS_OF_HISTORY = 6;

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Rng {
  // Random float in [min, max), rounded to 2 decimals.
  money: (min: number, max: number) => number;
  // Random integer in [min, max].
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  chance: (probability: number) => boolean;
}

function makeRng(seed: number): Rng {
  const rand = mulberry32(seed);
  return {
    money: (min, max) => Math.round((rand() * (max - min) + min) * 100) / 100,
    int: (min, max) => Math.floor(rand() * (max - min + 1)) + min,
    pick: (items) => items[Math.floor(rand() * items.length)],
    chance: (probability) => rand() < probability,
  };
}

// A transaction to be created, before it is bound to an account id.
interface DraftTransaction {
  account: "checking" | "credit";
  categoryId: string;
  name: string;
  merchantName: string;
  // Signed: negative = expense, positive = income.
  amount: number;
  date: Date;
}

const GROCERY_MERCHANTS = ["Whole Foods", "Trader Joe's", "Safeway", "Costco"];
const RESTAURANT_MERCHANTS = ["Chipotle", "Olive Garden", "The Corner Bistro", "Sakura Sushi"];
const COFFEE_MERCHANTS = ["Starbucks", "Blue Bottle", "Philz Coffee"];
const GAS_MERCHANTS = ["Shell", "Chevron", "BP"];
const RIDESHARE_MERCHANTS = ["Uber", "Lyft"];

function firstOfMonthsAgo(monthsAgo: number): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
}

function dayInMonth(base: Date, day: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), day);
}

/// Builds the full list of drafts across the history window.
function buildTransactions(rng: Rng): DraftTransaction[] {
  const txns: DraftTransaction[] = [];
  const today = new Date();

  for (let m = MONTHS_OF_HISTORY - 1; m >= 0; m--) {
    const month = firstOfMonthsAgo(m);

    // --- Recurring monthly items ---
    txns.push({
      account: "checking",
      categoryId: "sys-income-salary",
      name: "ACME Corp Payroll",
      merchantName: "ACME Corp",
      amount: 3500,
      date: dayInMonth(month, 1),
    });
    txns.push({
      account: "checking",
      categoryId: "sys-housing-rent",
      name: "Sunset Apartments Rent",
      merchantName: "Sunset Apartments",
      amount: -1450,
      date: dayInMonth(month, 2),
    });
    txns.push({
      account: "checking",
      categoryId: "sys-housing-utilities",
      name: "City Power & Water",
      merchantName: "City Utilities",
      amount: -rng.money(95, 165),
      date: dayInMonth(month, 5),
    });
    txns.push({
      account: "checking",
      categoryId: "sys-housing-internet",
      name: "Comcast Internet",
      merchantName: "Comcast",
      amount: -59.99,
      date: dayInMonth(month, 7),
    });
    txns.push({
      account: "credit",
      categoryId: "sys-entertainment-streaming",
      name: "Netflix Subscription",
      merchantName: "Netflix",
      amount: -15.99,
      date: dayInMonth(month, 12),
    });
    txns.push({
      account: "credit",
      categoryId: "sys-entertainment-streaming",
      name: "Spotify Premium",
      merchantName: "Spotify",
      amount: -10.99,
      date: dayInMonth(month, 12),
    });
    txns.push({
      account: "credit",
      categoryId: "sys-health-gym",
      name: "Anytime Fitness",
      merchantName: "Anytime Fitness",
      amount: -39.99,
      date: dayInMonth(month, 15),
    });
    txns.push({
      account: "checking",
      categoryId: "sys-transfers-cc",
      name: "Credit Card Payment",
      merchantName: "Visa",
      amount: -rng.money(700, 1100),
      date: dayInMonth(month, 20),
    });

    // --- Day-to-day spending, spread across the month ---
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = dayInMonth(month, day);
      // Don't generate transactions in the future.
      if (date > today) continue;

      // Groceries roughly twice a week.
      if (rng.chance(2 / 7)) {
        txns.push({
          account: "credit",
          categoryId: "sys-food-groceries",
          name: rng.pick(GROCERY_MERCHANTS),
          merchantName: rng.pick(GROCERY_MERCHANTS),
          amount: -rng.money(28, 130),
          date,
        });
      }
      // Restaurants ~1.5x per week.
      if (rng.chance(1.5 / 7)) {
        const merchant = rng.pick(RESTAURANT_MERCHANTS);
        txns.push({
          account: "credit",
          categoryId: "sys-food-restaurants",
          name: merchant,
          merchantName: merchant,
          amount: -rng.money(16, 68),
          date,
        });
      }
      // Coffee ~3x per week.
      if (rng.chance(3 / 7)) {
        const merchant = rng.pick(COFFEE_MERCHANTS);
        txns.push({
          account: "credit",
          categoryId: "sys-food-coffee",
          name: merchant,
          merchantName: merchant,
          amount: -rng.money(4.5, 7.5),
          date,
        });
      }
      // Gas ~once a week.
      if (rng.chance(1 / 7)) {
        const merchant = rng.pick(GAS_MERCHANTS);
        txns.push({
          account: "credit",
          categoryId: "sys-transport-gas",
          name: merchant,
          merchantName: merchant,
          amount: -rng.money(40, 70),
          date,
        });
      }
      // Rideshare occasionally.
      if (rng.chance(1 / 12)) {
        const merchant = rng.pick(RIDESHARE_MERCHANTS);
        txns.push({
          account: "credit",
          categoryId: "sys-transport-rideshare",
          name: merchant,
          merchantName: merchant,
          amount: -rng.money(9, 32),
          date,
        });
      }
      // Occasional shopping.
      if (rng.chance(1 / 20)) {
        txns.push({
          account: "credit",
          categoryId: "sys-shopping-clothing",
          name: "Uniqlo",
          merchantName: "Uniqlo",
          amount: -rng.money(25, 140),
          date,
        });
      }
    }
  }

  return txns;
}

/// Wipes any existing generated data for the user and rebuilds it. Deleting
/// accounts cascades to their transactions; budgets are removed explicitly.
export async function generateFinancialData(
  db: PrismaClient,
  userId: string,
): Promise<void> {
  await db.budget.deleteMany({ where: { userId } });
  await db.account.deleteMany({ where: { userId } });

  // Deterministic seed derived from the userId so each user gets stable data.
  const seed = [...userId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rng = makeRng(seed);

  const checking = await db.account.create({
    data: {
      userId,
      name: "Everyday Checking",
      type: "CHECKING",
      currentBalance: "4200.00",
      availableBalance: "4200.00",
      mask: "4021",
    },
  });
  const credit = await db.account.create({
    data: {
      userId,
      name: "Rewards Credit Card",
      type: "CREDIT_CARD",
      currentBalance: "-842.35",
      availableBalance: "4157.65",
      mask: "7788",
    },
  });
  await db.account.create({
    data: {
      userId,
      name: "High-Yield Savings",
      type: "SAVINGS",
      currentBalance: "15250.00",
      availableBalance: "15250.00",
      mask: "9033",
    },
  });

  const accountIds = { checking: checking.id, credit: credit.id };

  const drafts = buildTransactions(rng);
  await db.transaction.createMany({
    data: drafts.map((t) => ({
      accountId: accountIds[t.account],
      categoryId: t.categoryId,
      name: t.name,
      merchantName: t.merchantName,
      amount: t.amount.toFixed(2),
      date: t.date,
      isManual: true,
    })),
  });

  // A handful of monthly budgets on the most-used categories.
  const budgets: Array<{ categoryId: string; amount: string }> = [
    { categoryId: "sys-food-groceries", amount: "600.00" },
    { categoryId: "sys-food-restaurants", amount: "300.00" },
    { categoryId: "sys-transport-gas", amount: "220.00" },
    { categoryId: "sys-shopping-clothing", amount: "200.00" },
    { categoryId: "sys-entertainment-streaming", amount: "40.00" },
  ];
  await db.budget.createMany({
    data: budgets.map((b) => ({
      userId,
      categoryId: b.categoryId,
      amount: b.amount,
      period: "MONTHLY" as const,
    })),
  });
}
