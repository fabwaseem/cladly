"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartFrame } from "@/components/admin/charts/chart-frame";
import { formatShortDate } from "@/lib/format/date";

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
  return (
    <ChartFrame className={className} isEmpty={data.length === 0}>
      {({ width, height }) => (
        <BarChart
          width={width}
          height={height}
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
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
            formatter={(value, name) => [
              Number(value ?? 0),
              name === "primary" ? primaryLabel : secondaryLabel,
            ]}
          />
          <Bar dataKey="primary" fill="var(--clad-accent)" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar
            dataKey="secondary"
            fill="var(--clad-copper)"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      )}
    </ChartFrame>
  );
}
