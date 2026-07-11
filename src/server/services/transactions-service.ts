import { PAGE_SIZE } from "@/lib/validations/transactions";
import {
  findPaginated,
  countFiltered,
  type TransactionListFilters,
} from "@/server/repositories/transaction-repository";

// Plain row shape for the table. Includes categoryId so the inline category
// select knows the current value.
export interface TransactionRow {
  id: string;
  name: string;
  merchantName: string | null;
  amount: number;
  date: Date;
  accountName: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
}

export interface TransactionsPage {
  rows: TransactionRow[];
  total: number;
  page: number;
  pageCount: number;
}

interface GetTransactionsInput {
  userId: string;
  q?: string;
  categoryId?: string;
  accountId?: string;
  page: number;
}

export async function getTransactionsPage(
  input: GetTransactionsInput,
): Promise<TransactionsPage> {
  const filters: TransactionListFilters = {
    userId: input.userId,
    q: input.q,
    categoryId: input.categoryId,
    accountId: input.accountId,
  };

  const [items, total] = await Promise.all([
    findPaginated(filters, input.page, PAGE_SIZE),
    countFiltered(filters),
  ]);

  return {
    rows: items.map((t) => ({
      id: t.id,
      name: t.name,
      merchantName: t.merchantName,
      amount: t.amount.toNumber(),
      date: t.date,
      accountName: t.account.name,
      categoryId: t.categoryId,
      categoryName: t.category?.name ?? null,
      categoryColor: t.category?.color ?? null,
    })),
    total,
    page: input.page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}
