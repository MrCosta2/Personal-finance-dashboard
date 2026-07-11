"use client";

import { useTransition } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateTransactionCategoryAction } from "@/server/actions/transactions";
import { NO_CATEGORY } from "@/lib/validations/transactions";

interface CategoryOption {
  id: string;
  name: string;
}

interface CategorySelectProps {
  transactionId: string;
  currentCategoryId: string | null;
  categories: CategoryOption[];
}

// Inline re-categorization. Calls the Server Action inside a transition so the
// row shows a subtle pending state while the write and revalidation happen.
export function CategorySelect({
  transactionId,
  currentCategoryId,
  categories,
}: CategorySelectProps) {
  const [isPending, startTransition] = useTransition();

  function handleChange(value: string) {
    startTransition(async () => {
      await updateTransactionCategoryAction({ transactionId, categoryId: value });
    });
  }

  return (
    <Select
      value={currentCategoryId ?? NO_CATEGORY}
      onValueChange={handleChange}
      disabled={isPending}
    >
      <SelectTrigger className="h-8 w-[180px] data-[pending=true]:opacity-60" data-pending={isPending}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_CATEGORY}>Uncategorized</SelectItem>
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            {category.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
