"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/server/auth";
import { updateCategory } from "@/server/repositories/transaction-repository";
import { updateCategorySchema } from "@/lib/validations/transactions";

// Re-categorizes a transaction. Validates input with zod and scopes the write
// to the current user (the repository's where-clause enforces ownership), so a
// tampered transactionId can't touch someone else's data.
export async function updateTransactionCategoryAction(input: {
  transactionId: string;
  categoryId: string;
}) {
  const { transactionId, categoryId } = updateCategorySchema.parse(input);
  const user = await getCurrentUser();

  await updateCategory(user.id, transactionId, categoryId);

  // Category changes affect both the list and the overview's spending totals.
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard");
}
