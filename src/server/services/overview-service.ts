import {
  countAccountsByUser,
  sumAccountBalances,
} from "@/server/repositories/account-repository";
import {
  findRecentByUser,
  sumByUserInRange,
} from "@/server/repositories/transaction-repository";

// Plain, serializable shape for the UI. Keeping a DTO here decouples components
// from Prisma's types (Decimal, relation objects) and from the schema.
export interface RecentTransaction {
  id: string;
  name: string;
  merchantName: string | null;
  amount: number;
  date: Date;
  accountName: string;
  categoryName: string | null;
  categoryColor: string | null;
}

export interface OverviewData {
  hasData: boolean;
  netWorth: number;
  monthSpending: number;
  monthIncome: number;
  recentTransactions: RecentTransaction[];
}

function currentMonthRange(now = new Date()): { from: Date; to: Date } {
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { from, to };
}

/// Assembles everything the Overview page needs in a single call. Independent
/// queries run in parallel.
export async function getOverview(userId: string): Promise<OverviewData> {
  const { from, to } = currentMonthRange();

  const [accountCount, netWorth, monthSpending, monthIncome, recent] =
    await Promise.all([
      countAccountsByUser(userId),
      sumAccountBalances(userId),
      sumByUserInRange(userId, from, to, "expense"),
      sumByUserInRange(userId, from, to, "income"),
      findRecentByUser(userId),
    ]);

  return {
    hasData: accountCount > 0,
    netWorth,
    monthSpending,
    monthIncome,
    recentTransactions: recent.map((t) => ({
      id: t.id,
      name: t.name,
      merchantName: t.merchantName,
      amount: t.amount.toNumber(),
      date: t.date,
      accountName: t.account.name,
      categoryName: t.category?.name ?? null,
      categoryColor: t.category?.color ?? null,
    })),
  };
}
