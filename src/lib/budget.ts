// Pure budget math, kept free of database imports so it can be unit-tested in
// isolation (see budget.test.ts).

export interface BudgetProgressResult {
  remaining: number;
  percent: number;
  isOver: boolean;
}

export function computeBudgetProgress(limit: number, spent: number): BudgetProgressResult {
  return {
    remaining: limit - spent,
    percent: limit > 0 ? (spent / limit) * 100 : 0,
    isOver: spent > limit,
  };
}
