import { findBudgetsByUser } from "@/server/repositories/budget-repository";
import { sumByCategoryInRange } from "@/server/repositories/transaction-repository";
import type { BudgetPeriod } from "@/generated/prisma/client";

export interface BudgetProgress {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string | null;
  period: BudgetPeriod;
  limit: number;
  spent: number;
  remaining: number;
  // Raw percentage; the bar caps it at 100 but the number can exceed it.
  percent: number;
  isOver: boolean;
}

function currentMonthRange(now = new Date()): { from: Date; to: Date } {
  return {
    from: new Date(now.getFullYear(), now.getMonth(), 1),
    to: new Date(now.getFullYear(), now.getMonth() + 1, 1),
  };
}

/// Budgets joined with the current month's spending per category. Spending is
/// measured over the current month for every budget — non-monthly periods will
/// get proper windows in a later pass; today all seeded budgets are monthly.
export async function getBudgetsWithProgress(userId: string): Promise<BudgetProgress[]> {
  const { from, to } = currentMonthRange();
  const [budgets, spendingByCategory] = await Promise.all([
    findBudgetsByUser(userId),
    sumByCategoryInRange(userId, from, to),
  ]);

  const spentByCategory = new Map(spendingByCategory.map((s) => [s.categoryId, s.total]));

  return budgets.map((budget) => {
    const limit = budget.amount.toNumber();
    const spent = spentByCategory.get(budget.categoryId) ?? 0;
    return {
      id: budget.id,
      categoryId: budget.categoryId,
      categoryName: budget.category.name,
      categoryColor: budget.category.color,
      period: budget.period,
      limit,
      spent,
      remaining: limit - spent,
      percent: limit > 0 ? (spent / limit) * 100 : 0,
      isOver: spent > limit,
    };
  });
}
