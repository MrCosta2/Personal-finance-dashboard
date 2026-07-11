import { z } from "zod";

// Sentinel used by the category <Select> to mean "no category". Select options
// can't carry an empty-string value, so we map this to null at the boundary.
export const NO_CATEGORY = "none";

export const PAGE_SIZE = 20;

// Parses raw searchParams (all strings) into typed, safe filter values.
// `.catch(1)` means a bad `page` (e.g. "abc") falls back to 1 instead of
// throwing — the page must never crash on a hand-edited URL.
export const transactionFiltersSchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().optional(),
  account: z.string().optional(),
  page: z.coerce.number().int().min(1).catch(1),
});

export type TransactionFilters = z.infer<typeof transactionFiltersSchema>;

// Server Action input. Never trust the client: the action re-validates before
// touching the database. `categoryId` of NO_CATEGORY clears the category.
export const updateCategorySchema = z.object({
  transactionId: z.string().min(1),
  categoryId: z
    .string()
    .min(1)
    .transform((value) => (value === NO_CATEGORY ? null : value)),
});
