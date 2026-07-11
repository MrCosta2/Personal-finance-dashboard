"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upsertBudgetAction } from "@/server/actions/budgets";

interface CategoryOption {
  id: string;
  name: string;
}

// One form covers both create and edit: picking a category that already has a
// budget updates its amount (the action upserts on the unique key).
export function BudgetForm({ categories }: { categories: CategoryOption[] }) {
  const [isPending, startTransition] = useTransition();
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  const canSubmit = categoryId !== "" && Number(amount) > 0 && !isPending;

  function handleSubmit() {
    if (!canSubmit) return;
    startTransition(async () => {
      await upsertBudgetAction({ categoryId, amount, period: "MONTHLY" });
      setCategoryId("");
      setAmount("");
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="sm:w-[200px]">
            <SelectValue placeholder="Choose a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="budget-amount">Monthly limit</Label>
        <Input
          id="budget-amount"
          type="number"
          min="1"
          step="1"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="sm:w-[140px]"
        />
      </div>

      <Button onClick={handleSubmit} disabled={!canSubmit}>
        {isPending ? "Saving…" : "Set budget"}
      </Button>
    </div>
  );
}
