import { db } from "@/server/db";
import type { AccountType } from "@/generated/prisma/client";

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

/// Creates or updates a Plaid-linked account, keyed by its Plaid account id so
/// re-syncs update balances instead of duplicating.
export function upsertPlaidAccount(input: {
  userId: string;
  plaidItemId: string;
  plaidAccountId: string;
  name: string;
  officialName: string | null;
  type: AccountType;
  subtype: string | null;
  mask: string | null;
  currentBalance: number;
  availableBalance: number | null;
  currency: string;
}) {
  const shared = {
    name: input.name,
    officialName: input.officialName,
    type: input.type,
    subtype: input.subtype,
    mask: input.mask,
    currentBalance: input.currentBalance,
    availableBalance: input.availableBalance,
    currency: input.currency,
  };
  return db.account.upsert({
    where: { plaidAccountId: input.plaidAccountId },
    update: shared,
    create: {
      ...shared,
      userId: input.userId,
      plaidItemId: input.plaidItemId,
      plaidAccountId: input.plaidAccountId,
      isManual: false,
    },
  });
}
