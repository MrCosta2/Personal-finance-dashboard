"use client";

import { useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Sentinel for "no filter" — Select can't hold an empty-string value.
const ALL = "all";

interface Option {
  id: string;
  name: string;
}

interface TransactionsFiltersProps {
  categories: Option[];
  accounts: Option[];
}

// Filters write to the URL, not to component state: the page is a Server
// Component that reads searchParams, so the server does the filtering and the
// result is shareable and refresh-proof. Any change resets pagination to page 1.
export function TransactionsFilters({ categories, accounts }: TransactionsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.replace(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams],
  );

  function handleSearch(value: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setParam("q", value.trim() || null), 300);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Input
        placeholder="Search description or merchant…"
        defaultValue={searchParams.get("q") ?? ""}
        onChange={(event) => handleSearch(event.target.value)}
        className="sm:max-w-xs"
      />

      <Select
        value={searchParams.get("category") ?? ALL}
        onValueChange={(value) => setParam("category", value === ALL ? null : value)}
      >
        <SelectTrigger className="sm:w-[180px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All categories</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category.id} value={category.id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("account") ?? ALL}
        onValueChange={(value) => setParam("account", value === ALL ? null : value)}
      >
        <SelectTrigger className="sm:w-[180px]">
          <SelectValue placeholder="Account" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All accounts</SelectItem>
          {accounts.map((account) => (
            <SelectItem key={account.id} value={account.id}>
              {account.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
