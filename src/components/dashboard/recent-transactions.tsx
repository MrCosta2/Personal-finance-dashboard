import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import type { RecentTransaction } from "@/server/services/overview-service";

interface RecentTransactionsProps {
  transactions: RecentTransaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {transactions.map((t) => {
            const isIncome = t.amount > 0;
            return (
              <li key={t.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: t.categoryColor ?? "var(--muted-foreground)" }}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.merchantName ?? t.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {t.categoryName ?? "Uncategorized"} · {t.accountName}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-medium tabular-nums", isIncome && "text-green-600")}>
                    {formatCurrency(t.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(t.date)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
