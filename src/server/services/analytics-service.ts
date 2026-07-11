import {
  sumByCategoryInRange,
  sumByUserInRange,
} from "@/server/repositories/transaction-repository";
import { findSelectableCategories } from "@/server/repositories/category-repository";

const UNCATEGORIZED_COLOR = "#94a3b8";
const MAX_CATEGORY_SLICES = 8;

export interface CategorySlice {
  name: string;
  color: string;
  total: number;
}

export interface MonthlyPoint {
  month: string;
  spending: number;
  income: number;
}

function currentMonthRange(now = new Date()): { from: Date; to: Date } {
  return {
    from: new Date(now.getFullYear(), now.getMonth(), 1),
    to: new Date(now.getFullYear(), now.getMonth() + 1, 1),
  };
}

/// Spending per category for the current month, sorted high→low. Categories
/// beyond the top N are folded into a single "Other" slice (never invent new
/// colors for a long tail — the dataviz rule).
export async function getSpendingByCategory(userId: string): Promise<CategorySlice[]> {
  const { from, to } = currentMonthRange();
  const [grouped, categories] = await Promise.all([
    sumByCategoryInRange(userId, from, to),
    findSelectableCategories(userId),
  ]);

  const lookup = new Map(categories.map((c) => [c.id, c]));

  const slices = grouped
    .map((row) => {
      const category = row.categoryId ? lookup.get(row.categoryId) : undefined;
      return {
        name: category?.name ?? "Uncategorized",
        color: category?.color ?? UNCATEGORIZED_COLOR,
        total: row.total,
      };
    })
    .sort((a, b) => b.total - a.total);

  if (slices.length <= MAX_CATEGORY_SLICES) return slices;

  const top = slices.slice(0, MAX_CATEGORY_SLICES);
  const otherTotal = slices
    .slice(MAX_CATEGORY_SLICES)
    .reduce((sum, slice) => sum + slice.total, 0);
  return [...top, { name: "Other", color: UNCATEGORIZED_COLOR, total: otherTotal }];
}

/// Spending vs income for the last `months` months, oldest first.
export async function getMonthlyTrend(userId: string, months = 6): Promise<MonthlyPoint[]> {
  const now = new Date();
  const monthStarts = Array.from({ length: months }, (_, i) => {
    const offset = months - 1 - i;
    return new Date(now.getFullYear(), now.getMonth() - offset, 1);
  });

  return Promise.all(
    monthStarts.map(async (from) => {
      const to = new Date(from.getFullYear(), from.getMonth() + 1, 1);
      const [spending, income] = await Promise.all([
        sumByUserInRange(userId, from, to, "expense"),
        sumByUserInRange(userId, from, to, "income"),
      ]);
      return {
        month: from.toLocaleString("en-US", { month: "short" }),
        spending,
        income,
      };
    }),
  );
}
