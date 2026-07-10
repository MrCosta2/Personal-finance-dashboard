import { db } from "@/server/db";

// Data access for accounts. Repositories are the only place that imports Prisma;
// everything above them works with plain values.

export function findAccountsByUser(userId: string) {
  return db.account.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
}

export function countAccountsByUser(userId: string): Promise<number> {
  return db.account.count({ where: { userId } });
}

/// Net worth: the signed sum of every account balance (credit card debt is
/// negative and reduces the total). Summed in the database to avoid float math.
export async function sumAccountBalances(userId: string): Promise<number> {
  const result = await db.account.aggregate({
    where: { userId },
    _sum: { currentBalance: true },
  });
  return result._sum.currentBalance?.toNumber() ?? 0;
}
