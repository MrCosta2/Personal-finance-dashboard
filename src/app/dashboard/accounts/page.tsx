import { getCurrentUser } from "@/server/auth";
import { getAccountsOverview } from "@/server/services/account-service";
import { findConnectionsByUser } from "@/server/repositories/plaid-repository";
import { Card, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { AccountCard } from "@/components/accounts/account-card";
import { ConnectBankButton } from "@/components/plaid/connect-bank-button";
import { ConnectedInstitutions } from "@/components/plaid/connected-institutions";
import { formatCurrency } from "@/lib/format";

export default async function AccountsPage() {
  const user = await getCurrentUser();
  const [{ accounts, netWorth }, items] = await Promise.all([
    getAccountsOverview(user.id),
    findConnectionsByUser(user.id),
  ]);

  const connections = items.map((item) => ({
    id: item.id,
    name: item.institutionName ?? "Bank",
    status: item.status,
    accountCount: item._count.accounts,
    lastSyncedAt: item.lastSyncedAt,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>
        <ConnectBankButton />
      </div>

      {accounts.length === 0 ? (
        <p className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          No accounts yet. Connect a bank with Plaid, or load demo data from the
          Overview.
        </p>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardDescription>Net worth</CardDescription>
              <CardTitle className="text-2xl">{formatCurrency(netWorth)}</CardTitle>
            </CardHeader>
          </Card>

          <ConnectedInstitutions connections={connections} />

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
