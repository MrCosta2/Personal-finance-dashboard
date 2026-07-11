"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CurrencyTooltip } from "@/components/analytics/chart-tooltip";
import type { CategorySlice } from "@/server/services/analytics-service";

interface SpendingByCategoryChartProps {
  data: CategorySlice[];
}

// Magnitude comparison across categories -> horizontal bars, sorted by the
// service. One series, so no legend; each bar wears its category's own color and
// the name sits on the axis, so identity never rests on color alone.
export function SpendingByCategoryChart({ data }: SpendingByCategoryChartProps) {
  if (data.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No spending this month yet.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={120}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <Tooltip cursor={{ fill: "var(--muted)" }} content={<CurrencyTooltip />} />
        <Bar dataKey="total" name="Spending" radius={[0, 4, 4, 0]}>
          {data.map((slice) => (
            <Cell key={slice.name} fill={slice.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
