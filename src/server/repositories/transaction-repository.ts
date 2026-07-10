import { db } from "@/server/db";

// Data access for transactions. Amounts are signed (negative = expense).

// Transfers (credit-card payments, moves to savings) are not real spending or
// income — counting them would double-count the underlying purchases. We
// exclude the whole "Transfers" category subtree from money totals.
const TRANSFERS_PARENT_ID = "sys-transfers";

export function findRecentByUser(userId: string, limit = 8) {
  return db.transaction.findMany({
    where: { account: { userId } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: { account: true, category: true },
  });
}

type Direction = "expense" | "income";

/// Sums transaction amounts for a user within [from, to), for one direction,
/// excluding transfers. Returns a non-negative number.
export async function sumByUserInRange(
  userId: string,
  from: Date,
  to: Date,
  direction: Direction,
): Promise<number> {
  const result = await db.transaction.aggregate({
    where: {
      account: { userId },
      date: { gte: from, lt: to },
      amount: direction === "expense" ? { lt: 0 } : { gt: 0 },
      // Exclude the Transfers subtree; uncategorized transactions still count.
      NOT: { category: { parentId: TRANSFERS_PARENT_ID } },
    },
    _sum: { amount: true },
  });
  return Math.abs(result._sum.amount?.toNumber() ?? 0);
}
