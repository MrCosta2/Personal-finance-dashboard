import { Card, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

interface SummaryCardsProps {
  netWorth: number;
  monthSpending: number;
  monthIncome: number;
}

const CARD_LABELS = {
  netWorth: "Net worth",
  monthSpending: "Spent this month",
  monthIncome: "Income this month",
} as const;

export function SummaryCards({ netWorth, monthSpending, monthIncome }: SummaryCardsProps) {
  const cards = [
    { label: CARD_LABELS.netWorth, value: netWorth },
    { label: CARD_LABELS.monthSpending, value: monthSpending },
    { label: CARD_LABELS.monthIncome, value: monthIncome },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-2xl">{formatCurrency(card.value)}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
