import { getCurrentUser } from "@/server/auth";
import { getBudgetsWithProgress } from "@/server/services/budget-service";
import { findSelectableCategories } from "@/server/repositories/category-repository";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BudgetForm } from "@/components/budgets/budget-form";
import { BudgetCard } from "@/components/budgets/budget-card";

export default async function BudgetsPage() {
  const user = await getCurrentUser();

  const [budgets, categories] = await Promise.all([
    getBudgetsWithProgress(user.id),
    findSelectableCategories(user.id),
  ]);

  // Budgets track spending on leaf categories (transactions are categorized to
  // leaves), so only offer subcategories in the form.
  const leafCategories = categories
    .filter((category) => category.parentId !== null)
    .map((category) => ({ id: category.id, name: category.name }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Budgets</h1>

      <Card>
        <CardHeader>
          <CardTitle>Set a monthly budget</CardTitle>
        </CardHeader>
        <CardContent>
          <BudgetForm categories={leafCategories} />
        </CardContent>
      </Card>

      {budgets.length === 0 ? (
        <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          No budgets yet. Set one above to start tracking a category.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard key={budget.id} budget={budget} />
          ))}
        </div>
      )}
    </div>
  );
}
