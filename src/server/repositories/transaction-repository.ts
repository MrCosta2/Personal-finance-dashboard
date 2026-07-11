import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";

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

export interface CategorySpending {
  categoryId: string | null;
  total: number;
}

/// Sums expenses grouped by category within [from, to), excluding transfers.
/// Totals are returned as positive numbers.
export async function sumByCategoryInRange(
  userId: string,
  from: Date,
  to: Date,
): Promise<CategorySpending[]> {
  const grouped = await db.transaction.groupBy({
    by: ["categoryId"],
    where: {
      account: { userId },
      date: { gte: from, lt: to },
      amount: { lt: 0 },
      NOT: { category: { parentId: TRANSFERS_PARENT_ID } },
    },
    _sum: { amount: true },
  });

  return grouped.map((row) => ({
    categoryId: row.categoryId,
    total: Math.abs(row._sum.amount?.toNumber() ?? 0),
  }));
}

// --- Plaid sync ---

/// Creates or updates a Plaid transaction, keyed by its Plaid id so re-syncs
/// are idempotent.
export function upsertPlaidTransaction(input: {
  accountId: string;
  plaidTransactionId: string;
  amount: number;
  name: string;
  merchantName: string | null;
  date: Date;
  pending: boolean;
  categoryId: string | null;
}) {
  const shared = {
    amount: input.amount,
    name: input.name,
    merchantName: input.merchantName,
    date: input.date,
    pending: input.pending,
    categoryId: input.categoryId,
  };
  return db.transaction.upsert({
    where: { plaidTransactionId: input.plaidTransactionId },
    update: shared,
    create: {
      ...shared,
      accountId: input.accountId,
      plaidTransactionId: input.plaidTransactionId,
      isManual: false,
    },
  });
}

export function deletePlaidTransaction(plaidTransactionId: string) {
  return db.transaction.deleteMany({ where: { plaidTransactionId } });
}

// --- Filtered listing (transactions page) ---

export interface TransactionListFilters {
  userId: string;
  q?: string;
  categoryId?: string;
  accountId?: string;
}

// Builds the shared where-clause used by both the page query and its count, so
// the two can never drift apart. Scoped to the user via the account relation.
function buildListWhere({
  userId,
  q,
  categoryId,
  accountId,
}: TransactionListFilters): Prisma.TransactionWhereInput {
  return {
    account: { userId, ...(accountId ? { id: accountId } : {}) },
    ...(categoryId ? { categoryId } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { merchantName: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export function findPaginated(
  filters: TransactionListFilters,
  page: number,
  pageSize: number,
) {
  return db.transaction.findMany({
    where: buildListWhere(filters),
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: { account: true, category: true },
  });
}

export function countFiltered(filters: TransactionListFilters): Promise<number> {
  return db.transaction.count({ where: buildListWhere(filters) });
}

/// Updates a transaction's category, but only if it belongs to the given user
/// (enforced by the account relation in the where-clause). Returns whether a
/// row was actually updated, so the caller can distinguish "not found / not
/// yours" from success.
export async function updateCategory(
  userId: string,
  transactionId: string,
  categoryId: string | null,
): Promise<boolean> {
  const result = await db.transaction.updateMany({
    where: { id: transactionId, account: { userId } },
    data: { categoryId },
  });
  return result.count > 0;
}
