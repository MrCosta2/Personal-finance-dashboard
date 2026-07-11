import { getCurrentUser } from "@/server/auth";
import { getTransactionsPage } from "@/server/services/transactions-service";
import { findSelectableCategories } from "@/server/repositories/category-repository";
import { findAccountsByUser } from "@/server/repositories/account-repository";
import { transactionFiltersSchema } from "@/lib/validations/transactions";
import { TransactionsFilters } from "@/components/transactions/transactions-filters";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { TransactionsPagination } from "@/components/transactions/transactions-pagination";

// In Next 16 searchParams is a Promise and must be awaited.
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await getCurrentUser();
  const raw = await searchParams;

  const filters = transactionFiltersSchema.parse({
    q: firstValue(raw.q),
    category: firstValue(raw.category),
    account: firstValue(raw.account),
    page: firstValue(raw.page),
  });

  const [data, categories, accounts] = await Promise.all([
    getTransactionsPage({
      userId: user.id,
      q: filters.q,
      categoryId: filters.category,
      accountId: filters.account,
      page: filters.page,
    }),
    findSelectableCategories(user.id),
    findAccountsByUser(user.id),
  ]);

  const categoryOptions = categories.map((c) => ({ id: c.id, name: c.name }));
  const accountOptions = accounts.map((a) => ({ id: a.id, name: a.name }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="text-sm text-muted-foreground">{data.total} total</p>
      </div>

      <TransactionsFilters categories={categoryOptions} accounts={accountOptions} />
      <TransactionsTable rows={data.rows} categories={categoryOptions} />
      <TransactionsPagination
        page={data.page}
        pageCount={data.pageCount}
        params={{ q: filters.q, category: filters.category, account: filters.account }}
      />
    </div>
  );
}
