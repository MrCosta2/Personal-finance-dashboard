import { getCurrentUser } from "@/server/auth";
import { getAccountsOverview } from "@/server/services/account-service";
import { Card, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { AccountCard } from "@/components/accounts/account-card";
import { formatCurrency } from "@/lib/format";

export default async function AccountsPage() {
  const user = await getCurrentUser();
  const { accounts, netWorth } = await getAccountsOverview(user.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>

      {accounts.length === 0 ? (
        <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          No accounts yet. Load demo data from the Overview to see accounts here.
        </p>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardDescription>Net worth</CardDescription>
              <CardTitle className="text-2xl">{formatCurrency(netWorth)}</CardTitle>
            </CardHeader>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
