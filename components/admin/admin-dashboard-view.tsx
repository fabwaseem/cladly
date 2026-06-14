"use client";

import { CalendarBlank } from "@phosphor-icons/react";
import { useState } from "react";

import { AdminBarChart } from "@/components/admin/charts/admin-bar-chart";
import { AdminDonutChart } from "@/components/admin/charts/admin-donut-chart";
import { AdminLineChart } from "@/components/admin/charts/admin-line-chart";
import { AdminDashboardSkeleton } from "@/components/admin/admin-dashboard-skeleton";
import {
  AdminHeroMetrics,
  AdminKpiItem,
  AdminKpiPanel,
} from "@/components/admin/admin-kpi-panel";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { AdminStatsRange } from "@/lib/admin/types";
import { useAdminStats } from "@/lib/hooks/use-admin-stats";
import { cn } from "@/lib/utils";

const RANGES: { label: string; days: AdminStatsRange }[] = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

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

export function AdminDashboardView() {
  const [range, setRange] = useState<AdminStatsRange>(30);
  const { data, isPending, error } = useAdminStats(range);

  if (isPending) {
    return <AdminDashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="rounded-clad-lg border border-clad-error/20 bg-clad-error/5 p-6 text-sm text-clad-error">
        {error instanceof Error ? error.message : "Unable to load admin dashboard."}
      </div>
    );
  }

  const { kpis, charts } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-clad-ink-muted">
            Platform health at a glance — users, revenue, and bio page traffic.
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
          { label: "Total users", kpi: kpis.totalUsers, hint: "All registered accounts" },
          { label: "MRR", kpi: kpis.mrr, hint: "Estimated monthly recurring" },
          { label: "Total views", kpi: kpis.totalViews, hint: "All-time bio page views" },
          { label: "Pro subscribers", kpi: kpis.proSubscribers, hint: "Active Pro plans" },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <AdminKpiPanel title="Audience" description="Signups, activity, and conversion">
          <div className="grid gap-6 sm:grid-cols-2">
            <AdminKpiItem
              label="Active users"
              kpi={kpis.activeUsers}
              hint="MAU — distinct logins in range"
            />
            <AdminKpiItem
              label="New today"
              kpi={kpis.newUsersToday}
              hint="Signups since midnight"
            />
            <AdminKpiItem
              label="Conversion rate"
              kpi={kpis.conversionRate}
              hint="Paid users / verified users"
            />
            <AdminKpiItem
              label="Bio pages"
              kpi={kpis.totalBioPages}
              hint="Total pages created"
            />
          </div>
        </AdminKpiPanel>

        <AdminKpiPanel title="Revenue" description="Subscriptions and estimated billing">
          <div className="grid gap-6 sm:grid-cols-2">
            <AdminKpiItem
              label="Est. revenue"
              kpi={kpis.revenue}
              hint="Monthly gross from active subs"
            />
            <AdminKpiItem label="ARR" kpi={kpis.arr} hint="MRR × 12" />
            <AdminKpiItem
              label="Churn rate"
              kpi={kpis.churnRate}
              hint="Approx. cancellations in range"
            />
            <AdminKpiItem
              label="Storage"
              kpi={kpis.storageUsage}
              hint="File storage not tracked yet"
            />
          </div>
        </AdminKpiPanel>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-clad-ink">Trends</h2>
          <p className="text-sm text-clad-ink-muted">
            Growth and traffic patterns for the selected period.
          </p>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="User growth" description="Daily signups and cumulative users">
            <AdminBarChart
              data={charts.userGrowth}
              primaryLabel="New users"
              secondaryLabel="Total users"
            />
          </ChartCard>

          <ChartCard title="Revenue growth" description="Estimated MRR over time">
            <AdminLineChart
              data={charts.revenueGrowth}
              valueFormatter={(value) => `$${value.toLocaleString()}`}
              color="var(--clad-success)"
            />
          </ChartCard>

          <ChartCard title="Subscription growth" description="Active paid subscriptions">
            <AdminLineChart data={charts.subscriptionGrowth} color="var(--clad-copper)" />
          </ChartCard>

          <ChartCard title="Daily active users" description="Distinct users with login sessions">
            <AdminLineChart data={charts.dailyActiveUsers} />
          </ChartCard>

          <ChartCard title="Page views" description="Bio page views across the platform">
            <AdminLineChart data={charts.pageViews} color="var(--clad-accent-mid)" />
          </ChartCard>

          <ChartCard title="Top traffic sources" description="Referrers across all bio pages">
            <AdminDonutChart data={charts.topTrafficSources} />
          </ChartCard>

          <ChartCard title="Device distribution">
            <AdminDonutChart data={charts.deviceDistribution} />
          </ChartCard>

          <ChartCard title="Country distribution">
            <AdminDonutChart data={charts.countryDistribution} />
          </ChartCard>
        </div>
      </section>
    </div>
  );
}
