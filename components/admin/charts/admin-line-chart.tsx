"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartFrame } from "@/components/admin/charts/chart-frame";
import { formatShortDate } from "@/lib/format/date";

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
  return (
    <ChartFrame className={className} isEmpty={data.length === 0}>
      {({ width, height }) => (
        <LineChart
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
      )}
    </ChartFrame>
  );
}
