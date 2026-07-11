"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteBudgetAction } from "@/server/actions/budgets";

export function DeleteBudgetButton({ budgetId }: { budgetId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-8 text-muted-foreground"
      disabled={isPending}
      aria-label="Delete budget"
      onClick={() => startTransition(() => deleteBudgetAction({ budgetId }))}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
