"use client";

import { CalendarBlank } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AdminDashboardSkeleton } from "@/components/admin/admin-dashboard-skeleton";
import { AdminHeroMetrics } from "@/components/admin/admin-kpi-panel";
import { AdminLineChart } from "@/components/admin/charts/admin-line-chart";
import { ChartFrame } from "@/components/admin/charts/chart-frame";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { AdminAiUsageRange } from "@/lib/admin/ai-usage-types";
import { formatShortDate } from "@/lib/format/date";
import { useAdminAiUsage } from "@/lib/hooks/use-admin-ai-usage";
import { cn } from "@/lib/utils";

const RANGES: { label: string; days: AdminAiUsageRange }[] = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const FEATURE_LABELS: Record<string, string> = {
  aiSeo: "SEO",
  adminBlog: "Blog (admin)",
  adminBlogTopicSuggest: "Blog topic suggest",
  aiSkin: "Skin",
  aiEnhance: "Enhance",
};

function formatUsd(value: number): string {
  return `$${value.toFixed(value >= 1 ? 2 : 4)}`;
}

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden p-0", className)}>
      <div className="border-b border-clad-border bg-clad-surface-2/30 px-5 py-4">
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <CardDescription className="mt-0.5 text-xs">{description}</CardDescription>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}

export function AiUsageView() {
  const [range, setRange] = useState<AdminAiUsageRange>(30);
  const { data, isPending, error } = useAdminAiUsage(range);

  if (isPending) {
    return <AdminDashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="rounded-clad-lg border border-clad-error/20 bg-clad-error/5 p-6 text-sm text-clad-error">
        {error instanceof Error ? error.message : "Unable to load AI usage."}
      </div>
    );
  }

  const costSeries = data.daily.map((point) => ({
    date: point.date,
    value: point.costUsd,
  }));

  const requestSeries = data.daily.map((point) => ({
    date: point.date,
    value: point.requests,
  }));

  const featureChartData = data.byFeature.map((row) => ({
    feature: FEATURE_LABELS[row.feature] ?? row.feature,
    requests: row.requests,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            AI Usage
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-clad-ink-muted">
            OpenAI request volume, token spend, and credit consumption across all users.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <CalendarBlank className="size-4 text-clad-ink-muted" weight="duotone" />
          <div className="inline-flex rounded-clad-full border border-clad-border-strong bg-clad-surface p-1 shadow-sm">
            {RANGES.map((option) => (
              <button
                key={option.days}
                type="button"
                onClick={() => setRange(option.days)}
                className={cn(
                  "rounded-clad-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm",
                  range === option.days
                    ? "bg-clad-accent text-white shadow-[0_4px_12px_rgba(91,79,232,0.35)]"
                    : "text-clad-ink-muted hover:text-clad-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AdminHeroMetrics
        items={[
          {
            label: "Est. API cost",
            kpi: { value: formatUsd(data.totals.costUsd), change: null },
            hint: "Based on model pricing",
          },
          {
            label: "Total requests",
            kpi: { value: data.totals.requests, change: null },
            hint: `${data.totals.successRequests} ok · ${data.totals.errorRequests} failed`,
          },
          {
            label: "Total tokens",
            kpi: { value: data.totals.tokens, change: null },
            hint: "Input + output",
          },
          {
            label: "Credits charged",
            kpi: { value: data.totals.creditsCharged, change: null },
            hint: "User-facing credits consumed",
          },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Daily cost" description="Estimated OpenAI spend per day">
          <AdminLineChart
            data={costSeries}
            valueFormatter={(value) => formatUsd(value)}
            color="var(--clad-copper)"
          />
        </ChartCard>

        <ChartCard title="Daily requests" description="Successful and failed API calls">
          <AdminLineChart data={requestSeries} />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="By feature" description="Request count per AI feature">
          <ChartFrame isEmpty={featureChartData.length === 0}>
            {({ width, height }) => (
              <BarChart
                width={width}
                height={height}
                data={featureChartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="var(--clad-border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="feature"
                  tick={{ fill: "var(--clad-ink-muted)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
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
                  formatter={(value) => [Number(value ?? 0), "Requests"]}
                />
                <Bar
                  dataKey="requests"
                  fill="var(--clad-accent)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            )}
          </ChartFrame>
        </ChartCard>

        <ChartCard title="Top users" description="Highest estimated API cost">
          <div className="max-h-72 overflow-y-auto">
            {data.topUsers.length === 0 ? (
              <p className="text-sm text-clad-ink-muted">No usage in this period.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-clad-border text-xs text-clad-ink-muted">
                    <th className="pb-2 font-medium">User</th>
                    <th className="pb-2 font-medium text-right">Req</th>
                    <th className="pb-2 font-medium text-right">Cost</th>
                    <th className="pb-2 font-medium text-right">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topUsers.map((row) => (
                    <tr key={row.userId} className="border-b border-clad-border/60 last:border-0">
                      <td className="py-2.5 pr-2">
                        <Link
                          href={`/admin/users/${row.userId}`}
                          className="font-medium text-clad-accent hover:underline"
                        >
                          {row.name || row.email}
                        </Link>
                        <p className="text-xs text-clad-ink-muted">{row.email}</p>
                      </td>
                      <td className="py-2.5 text-right tabular-nums">{row.requests}</td>
                      <td className="py-2.5 text-right tabular-nums">
                        {formatUsd(row.costUsd)}
                      </td>
                      <td className="py-2.5 text-right tabular-nums">{row.credits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Recent requests" description="Latest 50 API calls">
        <div className="overflow-x-auto">
          {data.recentRequests.length === 0 ? (
            <p className="text-sm text-clad-ink-muted">No requests in this period.</p>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-clad-border text-xs text-clad-ink-muted">
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Feature</th>
                  <th className="pb-2 font-medium">Model</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Error</th>
                  <th className="pb-2 font-medium text-right">Tokens</th>
                  <th className="pb-2 font-medium text-right">Cost</th>
                  <th className="pb-2 font-medium text-right">Credits</th>
                </tr>
              </thead>
              <tbody>
                {data.recentRequests.map((row) => (
                  <tr key={row.id} className="border-b border-clad-border/60 last:border-0">
                    <td className="py-2.5 pr-3 text-xs text-clad-ink-muted">
                      {formatShortDate(row.createdAt)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <Link
                        href={`/admin/users/${row.userId}`}
                        className="text-clad-accent hover:underline"
                      >
                        {row.userName || row.userEmail}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3">
                      {FEATURE_LABELS[row.feature] ?? row.feature}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-clad-ink-muted">{row.model}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                          row.status === "success"
                            ? "bg-clad-success/10 text-clad-success"
                            : "bg-clad-error/10 text-clad-error",
                        )}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-clad-ink-muted">
                      {row.status === "error" ? (
                        <span title={row.errorMessage ?? undefined}>
                          {row.errorCode ?? "error"}
                          {row.errorMessage
                            ? ` — ${row.errorMessage.length > 48 ? `${row.errorMessage.slice(0, 48)}…` : row.errorMessage}`
                            : ""}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {row.totalTokens?.toLocaleString() ?? "—"}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {formatUsd(row.estimatedCostUsd)}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{row.creditsCharged}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </ChartCard>
    </div>
  );
}
