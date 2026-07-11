"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/server/auth";
import { upsertBudget, deleteBudget } from "@/server/repositories/budget-repository";
import { upsertBudgetSchema, deleteBudgetSchema } from "@/lib/validations/budgets";

export async function upsertBudgetAction(input: {
  categoryId: string;
  amount: string;
  period?: string;
}) {
  const { categoryId, amount, period } = upsertBudgetSchema.parse(input);
  const user = await getCurrentUser();

  await upsertBudget(user.id, categoryId, amount, period);

  revalidatePath("/dashboard/budgets");
  revalidatePath("/dashboard");
}

export async function deleteBudgetAction(input: { budgetId: string }) {
  const { budgetId } = deleteBudgetSchema.parse(input);
  const user = await getCurrentUser();

  await deleteBudget(user.id, budgetId);

  revalidatePath("/dashboard/budgets");
}
