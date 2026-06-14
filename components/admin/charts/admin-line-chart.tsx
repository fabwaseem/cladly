"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatShortDate } from "@/lib/format/date";
import { cn } from "@/lib/utils";

type AdminLineChartProps = {
  data: { date: string; value: number }[];
  valueFormatter?: (value: number) => string;
  color?: string;
  className?: string;
};

export function AdminLineChart({
  data,
  valueFormatter = (value) => String(value),
  color = "var(--clad-accent)",
  className,
}: AdminLineChartProps) {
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
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
            formatter={(value) => [valueFormatter(Number(value ?? 0)), ""]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
