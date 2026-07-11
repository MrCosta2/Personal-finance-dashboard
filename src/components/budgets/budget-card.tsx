import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { DeleteBudgetButton } from "@/components/budgets/delete-budget-button";
import type { BudgetProgress } from "@/server/services/budget-service";

const OVER_BUDGET_COLOR = "#ef4444";

export function BudgetCard({ budget }: { budget: BudgetProgress }) {
  const barWidth = Math.min(budget.percent, 100);
  const barColor = budget.isOver ? OVER_BUDGET_COLOR : budget.categoryColor ?? "var(--primary)";

  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: budget.categoryColor ?? "var(--muted-foreground)" }}
              aria-hidden
            />
            <span className="font-medium">{budget.categoryName}</span>
          </div>
          <DeleteBudgetButton budgetId={budget.id} />
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${barWidth}%`, backgroundColor: barColor }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
          </span>
          <span
            className={cn(
              "font-medium",
              budget.isOver ? "text-red-600" : "text-muted-foreground",
            )}
          >
            {budget.isOver
              ? `${formatCurrency(Math.abs(budget.remaining))} over`
              : `${formatCurrency(budget.remaining)} left`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
