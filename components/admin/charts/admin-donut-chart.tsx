"use client";

import { Cell, Pie, PieChart, Tooltip } from "recharts";

import {
  CHART_HEIGHT_COMPACT,
  ChartFrame,
} from "@/components/admin/charts/chart-frame";
import { cn } from "@/lib/utils";

const SLICE_COLORS = [
  "var(--clad-accent)",
  "var(--clad-copper)",
  "var(--clad-success)",
  "var(--clad-warning)",
  "#7b5fe8",
  "#c4864a",
  "#1a8f5b",
  "#6b6560",
];

type AdminDonutChartProps = {
  data: { label: string; count: number; share: number }[];
  className?: string;
};

export function AdminDonutChart({ data, className }: AdminDonutChartProps) {
  if (data.length === 0) {
    return (
      <ChartFrame className={className} isEmpty height={CHART_HEIGHT_COMPACT} />
    );
  }

  return (
    <div className={cn("grid gap-4 md:grid-cols-[1fr_1.1fr] md:items-center", className)}>
      <ChartFrame height={CHART_HEIGHT_COMPACT}>
        {({ width, height }) => (
          <PieChart width={width} height={height}>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius="58%"
              outerRadius="82%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.label} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--clad-surface)",
                border: "1px solid var(--clad-border-strong)",
                borderRadius: "12px",
                fontSize: "12px",
              }}
              formatter={(value, _name, item) => [
                `${Number(value ?? 0).toLocaleString()} (${item.payload.share}%)`,
                item.payload.label,
              ]}
            />
          </PieChart>
        )}
      </ChartFrame>

      <ul className="space-y-2">
        {data.map((item, index) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }}
              />
              <span className="truncate text-clad-ink">{item.label}</span>
            </span>
            <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
              {item.share}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
