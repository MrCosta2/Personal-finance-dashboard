"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CurrencyTooltip } from "@/components/analytics/chart-tooltip";
import { formatCompactCurrency } from "@/lib/format";
import type { MonthlyPoint } from "@/server/services/analytics-service";

interface MonthlyTrendChartProps {
  data: MonthlyPoint[];
}

// Two series (income vs spending) over time — same money axis, so a single
// scale (never a dual axis). Two series means a legend, plus distinct colors, so
// identity is carried by legend + color together.
const INCOME_COLOR = "#16a34a";
const SPENDING_COLOR = "#f97316";

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ left: 8, right: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <YAxis
          width={52}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
        />
        <Tooltip cursor={{ fill: "var(--muted)" }} content={<CurrencyTooltip />} />
        <Legend />
        <Bar dataKey="income" name="Income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} />
        <Bar dataKey="spending" name="Spending" fill={SPENDING_COLOR} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
