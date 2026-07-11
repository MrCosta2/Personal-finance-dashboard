import { getCurrentUser } from "@/server/auth";
import {
  getSpendingByCategory,
  getMonthlyTrend,
} from "@/server/services/analytics-service";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MonthlyTrendChart } from "@/components/analytics/monthly-trend-chart";
import { SpendingByCategoryChart } from "@/components/analytics/spending-by-category-chart";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();

  const [byCategory, trend] = await Promise.all([
    getSpendingByCategory(user.id),
    getMonthlyTrend(user.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>

      <Card>
        <CardHeader>
          <CardTitle>Income vs spending · last 6 months</CardTitle>
        </CardHeader>
        <CardContent>
          <MonthlyTrendChart data={trend} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Spending by category · this month</CardTitle>
        </CardHeader>
        <CardContent>
          <SpendingByCategoryChart data={byCategory} />
        </CardContent>
      </Card>
    </div>
  );
}
