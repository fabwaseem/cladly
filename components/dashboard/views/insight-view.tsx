"use client";

import { InsightSkeleton } from "@/components/dashboard/skeletons/insight-skeleton";
import {
  ArrowSquareOut,
  CursorClick,
  Eye,
  Globe,
  Lightning,
} from "@phosphor-icons/react";
import {
  formatDayOfMonth,
  formatMonthShort,
  formatMonthYear,
  formatRelativeTime,
  formatShortDate,
} from "@/lib/format/date";
import { useState } from "react";

import { StatCard } from "@/components/dashboard/stat-card";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { DailyPoint } from "@/lib/analytics/types";
import { countryName } from "@/lib/analytics/track";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { useInsights, type InsightsDays } from "@/lib/hooks/use-analytics";
import { usePlan } from "@/lib/hooks/use-plan";
import { planDisplayName } from "@/lib/billing/plans";
import { cn } from "@/lib/utils";

const DATE_RANGES: { label: string; days: InsightsDays }[] = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "All", days: "all" },
];

const DEMO_HOURLY = Array.from({ length: 24 }, (_, hour) => {
  if (hour >= 18 && hour <= 21) return 14;
  if (hour >= 12 && hour <= 17) return 9;
  if (hour >= 9 && hour <= 11) return 5;
  return 2;
});
const DEMO_REFERRERS = [
  { label: "Instagram", count: 84 },
  { label: "Direct", count: 52 },
  { label: "Google", count: 31 },
  { label: "X / Twitter", count: 18 },
];

const HOUR_BUCKETS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];

function formatTrend(change: number | null): string | undefined {
  if (change === null) return undefined;
  return `${change >= 0 ? "+" : ""}${change}%`;
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-5 text-center">
      <p className="text-xs leading-relaxed text-clad-ink-muted">{children}</p>
    </div>
  );
}

function InsightUpgradeGate({
  locked,
  title,
  description,
  upgradeLabel,
  onUpgrade,
  children,
  className,
}: {
  locked: boolean;
  title: string;
  description: string;
  upgradeLabel: string;
  onUpgrade: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          locked && "pointer-events-none select-none blur-[3px] opacity-45",
        )}
        aria-hidden={locked}
      >
        {children}
      </div>
      {locked ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-clad-md bg-gradient-to-b from-clad-surface/55 to-clad-surface/92 px-5 py-6 text-center">
          <p className="text-sm font-semibold text-clad-ink">{title}</p>
          <p className="max-w-[240px] text-xs leading-relaxed text-clad-ink-muted">
            {description}
          </p>
          <Button size="sm" className="mt-1" onClick={onUpgrade}>
            {upgradeLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function DemoReferrersList() {
  return (
    <div className="space-y-3">
      {DEMO_REFERRERS.map((referrer) => (
        <div
          key={referrer.label}
          className="flex items-center justify-between gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5"
        >
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-clad-ink">
            <ArrowSquareOut
              className="h-3.5 w-3.5 shrink-0 text-clad-ink-muted"
              weight="bold"
            />
            <span className="truncate">{referrer.label}</span>
          </span>
          <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
            {referrer.count.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Charts ── */

function barHeight(value: number, max: number) {
  if (value <= 0) return 0;
  return Math.min(100, Math.max((value / max) * 100, 2));
}

function TrafficChart({ daily }: { daily: DailyPoint[] }) {
  const max = Math.max(...daily.flatMap((d) => [d.views, d.clicks]), 1);
  const [active, setActive] = useState<number | null>(null);
  const labelEvery = Math.max(1, Math.ceil(daily.length / 14));

  return (
    <div>
      <div className="flex h-48 items-end gap-px overflow-hidden sm:gap-1">
        {daily.map((point, index) => (
          <button
            key={point.date}
            type="button"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            aria-label={`${formatShortDate(point.date)}: ${point.views} views, ${point.clicks} clicks`}
            className="group relative flex h-full flex-1 cursor-pointer items-end"
          >
            {active === index ? (
              <span className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-clad-sm bg-clad-ink px-2 py-1 font-mono text-[10px] font-semibold text-clad-surface">
                {formatShortDate(point.date)} · {point.views} views ·{" "}
                {point.clicks} clicks
              </span>
            ) : null}
            <span className="relative h-full w-full">
              <span
                className={cn(
                  "absolute bottom-0 w-full rounded-t-sm transition-colors",
                  active === index ? "bg-clad-accent/35" : "bg-clad-accent/15",
                )}
                style={{ height: `${barHeight(point.views, max)}%` }}
              />
              <span
                className={cn(
                  "absolute bottom-0 w-full rounded-t-sm transition-colors",
                  active === index
                    ? "bg-gradient-to-t from-clad-accent to-clad-accent-mid"
                    : "bg-clad-accent/55",
                )}
                style={{ height: `${barHeight(point.clicks, max)}%` }}
              />
            </span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-px sm:gap-1">
        {daily.map((point, index) => (
          <span
            key={point.date}
            className="flex-1 truncate text-center font-mono text-[8px] uppercase text-clad-ink-muted"
          >
            {index % labelEvery === 0 ? formatDayOfMonth(point.date) : ""}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-5 text-xs text-clad-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-clad-accent/20" />
          Views
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-clad-accent/60" />
          Clicks
        </span>
      </div>
    </div>
  );
}

function bucketHours(hourly: number[]): number[] {
  const buckets = Array.from({ length: 8 }, () => 0);
  hourly.forEach((count, hour) => {
    buckets[Math.floor(hour / 3)] += count;
  });
  return buckets;
}

function PeakHoursChart({ hourly }: { hourly: number[] }) {
  const buckets = bucketHours(hourly);
  const max = Math.max(...buckets, 1);

  return (
    <div>
      <div className="flex h-28 items-end gap-1.5 overflow-hidden">
        {buckets.map((value, index) => (
          <div
            key={HOUR_BUCKETS[index]}
            className="flex h-full flex-1 flex-col items-center justify-end"
            title={`${HOUR_BUCKETS[index]}: ${value} views`}
          >
            <span
              className="w-full rounded-t-md bg-gradient-to-t from-clad-copper to-clad-copper-mid opacity-80"
              style={{ height: `${barHeight(value, max)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {HOUR_BUCKETS.map((label) => (
          <span
            key={label}
            className="flex-1 text-center font-mono text-[9px] uppercase text-clad-ink-muted"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function peakWindowLabel(hourly: number[]): string | null {
  const buckets = bucketHours(hourly);
  const total = buckets.reduce((sum, value) => sum + value, 0);
  if (total === 0) return null;

  const peak = buckets.indexOf(Math.max(...buckets));
  const windows = [
    "12am – 3am",
    "3am – 6am",
    "6am – 9am",
    "9am – 12pm",
    "12pm – 3pm",
    "3pm – 6pm",
    "6pm – 9pm",
    "9pm – 12am",
  ];
  return windows[peak];
}

/* ── Insight view ── */

export function InsightView() {
  const { limits, canUse, billingEnabled } = usePlan();
  const { openUpgrade } = usePlanGate();
  const maxDays = limits?.maxAnalyticsDays ?? 7;
  const showAdvanced = canUse("analyticsAdvanced");
  const [days, setDays] = useState<InsightsDays>(
    maxDays === null || maxDays >= 30 ? 30 : 7,
  );
  const { data: insights, isPending, isError } = useInsights(days);

  function isRangeLocked(range: InsightsDays): boolean {
    if (!billingEnabled) return false;
    if (range === "all") return maxDays !== null;
    if (range !== 7 && !canUse("analyticsAdvanced")) return true;
    if (
      typeof range === "number" &&
      maxDays !== null &&
      range > maxDays
    ) {
      return true;
    }
    return false;
  }

  function handleRangeClick(range: InsightsDays) {
    if (isRangeLocked(range)) {
      if (range === "all") {
        openUpgrade({
          minimumTier: "business",
          title: "All-time analytics",
          description: `See your full traffic history on ${planDisplayName("business")}.`,
        });
        return;
      }
      openUpgrade({
        feature: "analyticsAdvanced",
        description: "Longer ranges, peak hours, and referrer breakdowns are on Pro.",
      });
      return;
    }
    setDays(range);
  }

  const peakWindow = insights ? peakWindowLabel(insights.hourly) : null;
  const demoPeakWindow = peakWindowLabel(DEMO_HOURLY);
  const hasTraffic = insights
    ? insights.views.value > 0 || insights.clicks.value > 0
    : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            Insight
          </h1>
          <p className="mt-1 text-sm text-clad-ink-muted">
            How your page is performing.
          </p>
        </div>

        <div className="flex items-center rounded-full border border-clad-border bg-clad-surface-2/80 p-1">
          {DATE_RANGES.map((range) => {
            const locked = isRangeLocked(range.days);
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => handleRangeClick(range.days)}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                  days === range.days
                    ? "bg-clad-surface text-clad-ink shadow-[0_2px_8px_var(--clad-shadow-layer)]"
                    : "text-clad-ink-muted hover:text-clad-ink",
                  locked && days !== range.days && "opacity-60",
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {isPending ? (
        <InsightSkeleton />
      ) : isError || !insights ? (
        <EmptyHint>Could not load insights. Try refreshing.</EmptyHint>
      ) : (
        <>
          {/* stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Eye}
              label="Page views"
              value={insights.views.value.toLocaleString()}
              trend={formatTrend(insights.views.change)}
              trendLabel="vs. previous period"
            />
            <StatCard
              icon={CursorClick}
              label="Link clicks"
              value={insights.clicks.value.toLocaleString()}
              trend={formatTrend(insights.clicks.change)}
              trendLabel="vs. previous period"
            />
            <StatCard
              icon={Lightning}
              label="Click-through rate"
              value={`${insights.ctr.value}%`}
              trend={formatTrend(insights.ctr.change)}
              trendLabel="vs. previous period"
            />
            <StatCard
              icon={Globe}
              label="Unique visitors"
              value={insights.uniqueVisitors.value.toLocaleString()}
              trend={formatTrend(insights.uniqueVisitors.change)}
              trendLabel="vs. previous period"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* traffic chart */}
            <Card className="p-6 lg:col-span-2">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Views &amp; clicks</CardTitle>
                  <CardDescription>
                    Daily traffic over the last {insights.days} days.
                  </CardDescription>
                </div>
              </div>
              {hasTraffic ? (
                <TrafficChart daily={insights.daily} />
              ) : (
                <EmptyHint>
                  No traffic in this period yet. Share your page to start
                  collecting data.
                </EmptyHint>
              )}
            </Card>

            {/* peak hours */}
            <Card className="p-6">
              <CardTitle>Peak hours</CardTitle>
              <CardDescription>
                When your audience is most active.
              </CardDescription>
              <InsightUpgradeGate
                locked={billingEnabled && !showAdvanced}
                title="Peak hours"
                description="See when visitors engage most so you can post at the right time."
                upgradeLabel={`Upgrade to ${planDisplayName("pro")}`}
                onUpgrade={() =>
                  openUpgrade({
                    feature: "analyticsAdvanced",
                    description:
                      "Peak hours and referrer breakdowns are available on Pro.",
                  })
                }
                className="mt-6"
              >
                <PeakHoursChart
                  hourly={showAdvanced ? insights.hourly : DEMO_HOURLY}
                />
                {(showAdvanced ? peakWindow : demoPeakWindow) ? (
                  <div className="mt-6 rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-4 text-center">
                    <p className="text-xs leading-relaxed text-clad-ink-muted">
                      Most views happen between{" "}
                      <span className="font-semibold text-clad-ink">
                        {showAdvanced ? peakWindow : demoPeakWindow}
                      </span>
                      . Post around then for max reach.
                    </p>
                  </div>
                ) : null}
              </InsightUpgradeGate>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* top links */}
            <Card className="p-6 lg:col-span-2">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Top performing links</CardTitle>
                  <CardDescription>
                    Ranked by clicks in the selected period.
                  </CardDescription>
                </div>
              </div>

              {insights.topLinks.length === 0 ? (
                <EmptyHint>
                  No link clicks in this period yet. Clicks are tracked
                  automatically on your public page.
                </EmptyHint>
              ) : (
                <div className="space-y-4">
                  {insights.topLinks.map((link, index) => (
                    <div
                      key={link.blockId ?? `${link.title}-${index}`}
                      className="flex items-center gap-3"
                    >
                      <span className="w-5 shrink-0 text-center font-mono text-xs text-clad-ink-muted">
                        {index + 1}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-clad-md border border-clad-border bg-clad-surface-2 text-clad-ink">
                        <PlatformIcon
                          platform={link.platform}
                          className="h-4 w-4"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-clad-ink">
                            {link.title}
                          </p>
                          <p className="shrink-0 font-mono text-xs text-clad-ink-muted">
                            {link.clicks.toLocaleString()} clicks
                          </p>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-clad-surface-2">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-clad-accent to-clad-accent-mid"
                            style={{ width: `${link.share}%` }}
                          />
                        </div>
                      </div>
                      <span className="hidden w-12 shrink-0 text-right font-mono text-xs text-clad-ink-muted sm:block">
                        {link.share}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <CardTitle>Top referrers</CardTitle>
              <CardDescription>
                Where your visitors come from.
              </CardDescription>
              <InsightUpgradeGate
                locked={billingEnabled && !showAdvanced}
                title="Top referrers"
                description="Track which platforms and sites send traffic to your page."
                upgradeLabel={`Upgrade to ${planDisplayName("pro")}`}
                onUpgrade={() =>
                  openUpgrade({
                    feature: "analyticsAdvanced",
                    description:
                      "Referrer breakdowns and longer date ranges are available on Pro.",
                  })
                }
                className="mt-5"
              >
                {showAdvanced ? (
                  insights.referrers.length === 0 ? (
                    <EmptyHint>No referrer data yet.</EmptyHint>
                  ) : (
                    <div className="space-y-3">
                      {insights.referrers.map((referrer) => (
                        <div
                          key={referrer.label}
                          className="flex items-center justify-between gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5"
                        >
                          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-clad-ink">
                            <ArrowSquareOut
                              className="h-3.5 w-3.5 shrink-0 text-clad-ink-muted"
                              weight="bold"
                            />
                            <span className="truncate">{referrer.label}</span>
                          </span>
                          <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                            {referrer.count.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <DemoReferrersList />
                )}
              </InsightUpgradeGate>
            </Card>
          </div>

          {/* activity feed */}
          <Card className="p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>
                  Live feed of what&apos;s happening on your page.
                </CardDescription>
              </div>
            </div>

            {insights.activity.length === 0 ? (
              <EmptyHint>
                Activity will show up here as people visit your page.
              </EmptyHint>
            ) : (
              <div className="divide-y divide-clad-border">
                {insights.activity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-3 py-3">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        activity.type === "subscriber"
                          ? "bg-clad-success"
                          : activity.type === "click"
                            ? "bg-clad-accent"
                            : "bg-clad-copper",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-clad-ink">
                        <span className="font-semibold">
                          {activity.type === "subscriber"
                            ? "New subscriber"
                            : activity.type === "click"
                              ? "Link click"
                              : "Page view"}
                        </span>
                        <span className="text-clad-ink-muted">
                          {" "}
                          — {activity.detail}
                        </span>
                      </p>
                    </div>
                    {activity.country ? (
                      <span className="hidden shrink-0 text-xs text-clad-ink-muted sm:block">
                        {countryName(activity.country)}
                      </span>
                    ) : null}
                    <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                      {formatRelativeTime(activity.at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
