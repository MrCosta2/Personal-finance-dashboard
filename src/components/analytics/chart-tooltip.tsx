"use client";

import { formatCurrency } from "@/lib/format";

// Recharts injects `active`, `payload`, and `label` at runtime. We type them
// with our own optional-props shape (rather than Recharts' strict generics) so
// the component slots into <Tooltip content={...} /> without generic friction.
interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
}

interface CurrencyTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
}

// Shared tooltip for the analytics charts. Values use text ink (not the series
// color); a small swatch beside each row carries identity.
export function CurrencyTooltip({ active, payload, label }: CurrencyTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
      {label !== undefined && <p className="mb-1 font-medium">{label}</p>}
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={String(entry.name)} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden
            />
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="ml-auto font-medium tabular-nums">
              {formatCurrency(Number(entry.value ?? 0))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
