import { getCurrentUser } from "@/server/auth";
import { getOverview } from "@/server/services/overview-service";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { EmptyState } from "@/components/dashboard/empty-state";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const overview = await getOverview(user.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>

      {overview.hasData ? (
        <>
          <SummaryCards
            netWorth={overview.netWorth}
            monthSpending={overview.monthSpending}
            monthIncome={overview.monthIncome}
          />
          <RecentTransactions transactions={overview.recentTransactions} />
        </>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
