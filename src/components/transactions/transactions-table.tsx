import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategorySelect } from "@/components/transactions/category-select";
import type { TransactionRow } from "@/server/services/transactions-service";

interface CategoryOption {
  id: string;
  name: string;
}

interface TransactionsTableProps {
  rows: TransactionRow[];
  categories: CategoryOption[];
}

export function TransactionsTable({ rows, categories }: TransactionsTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
        No transactions match your filters.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Account</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(row.date)}
              </TableCell>
              <TableCell className="font-medium">{row.merchantName ?? row.name}</TableCell>
              <TableCell>
                <CategorySelect
                  transactionId={row.id}
                  currentCategoryId={row.categoryId}
                  categories={categories}
                />
              </TableCell>
              <TableCell className="text-muted-foreground">{row.accountName}</TableCell>
              <TableCell
                className={cn(
                  "text-right font-medium tabular-nums",
                  row.amount > 0 && "text-green-600",
                )}
              >
                {formatCurrency(row.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
