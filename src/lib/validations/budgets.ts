import { z } from "zod";

export const budgetPeriods = ["WEEKLY", "MONTHLY", "YEARLY"] as const;

// Amount arrives from a text input, so coerce and guard the range. Server
// Actions re-validate with this before writing.
export const upsertBudgetSchema = z.object({
  categoryId: z.string().min(1),
  amount: z.coerce.number().positive().max(1_000_000),
  period: z.enum(budgetPeriods).default("MONTHLY"),
});

export const deleteBudgetSchema = z.object({
  budgetId: z.string().min(1),
});
