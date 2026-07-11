import { db } from "@/server/db";
import type { BudgetPeriod } from "@/generated/prisma/client";

// Data access for budgets.

export function findBudgetsByUser(userId: string) {
  return db.budget.findMany({
    where: { userId },
    include: { category: { select: { id: true, name: true, color: true } } },
    orderBy: { createdAt: "asc" },
  });
}

/// Creates or updates a budget. The unique (userId, categoryId, period) key
/// means re-adding an existing category simply updates its amount — so one
/// operation covers both "create" and "edit".
export function upsertBudget(
  userId: string,
  categoryId: string,
  amount: number,
  period: BudgetPeriod,
) {
  return db.budget.upsert({
    where: { userId_categoryId_period: { userId, categoryId, period } },
    update: { amount },
    create: { userId, categoryId, amount, period },
  });
}

/// Deletes a budget only if it belongs to the user. Returns whether a row was
/// removed.
export async function deleteBudget(userId: string, budgetId: string): Promise<boolean> {
  const result = await db.budget.deleteMany({ where: { id: budgetId, userId } });
  return result.count > 0;
}
