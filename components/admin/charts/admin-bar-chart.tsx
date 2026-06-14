"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatShortDate } from "@/lib/format/date";
import { cn } from "@/lib/utils";

type AdminBarChartProps = {
  data: { date: string; primary: number; secondary: number }[];
  primaryLabel?: string;
  secondaryLabel?: string;
  className?: string;
};

export function AdminBarChart({
  data,
  primaryLabel = "New",
  secondaryLabel = "Total",
  className,
}: AdminBarChartProps) {
  if (data.length === 0) {
    return (
      <div className={cn("flex h-56 items-center justify-center text-sm text-clad-ink-muted", className)}>
        No data for this period
      </div>
    );
  }

  return (
    <div className={cn("h-56 w-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--clad-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => formatShortDate(value)}
            tick={{ fill: "var(--clad-ink-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tick={{ fill: "var(--clad-ink-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={{
              background: "var(--clad-surface)",
              border: "1px solid var(--clad-border-strong)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            labelFormatter={(label) => formatShortDate(String(label))}
            formatter={(value, name) => [Number(value ?? 0), name === "primary" ? primaryLabel : secondaryLabel]}
          />
          <Bar dataKey="primary" fill="var(--clad-accent)" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="secondary" fill="var(--clad-copper)" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
