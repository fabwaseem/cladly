"use client";

import {
  ArrowSquareOut,
  ChartLineUp,
  CursorClick,
  Eye,
  Lightning,
  Timer,
} from "@phosphor-icons/react";
import { useState } from "react";

import { StatCard } from "@/components/dashboard/stat-card";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ── Temp data (replace with real analytics later) ── */

const RANGES = ["7D", "30D", "90D"] as const;

const DAILY_TRAFFIC = [
  { day: "May 28", views: 210, clicks: 96 },
  { day: "May 29", views: 244, clicks: 118 },
  { day: "May 30", views: 198, clicks: 84 },
  { day: "May 31", views: 312, clicks: 150 },
  { day: "Jun 1", views: 287, clicks: 132 },
  { day: "Jun 2", views: 356, clicks: 171 },
  { day: "Jun 3", views: 298, clicks: 140 },
  { day: "Jun 4", views: 334, clicks: 162 },
  { day: "Jun 5", views: 421, clicks: 208 },
  { day: "Jun 6", views: 389, clicks: 181 },
  { day: "Jun 7", views: 446, clicks: 224 },
  { day: "Jun 8", views: 402, clicks: 196 },
  { day: "Jun 9", views: 478, clicks: 241 },
  { day: "Jun 10", views: 365, clicks: 178 },
];

const TOP_LINKS = [
  { platform: "instagram", title: "Instagram", clicks: 1248, ctr: 38 },
  { platform: "youtube", title: "YouTube", clicks: 876, ctr: 27 },
  { platform: "custom", title: "Portfolio", clicks: 542, ctr: 17 },
  { platform: "github", title: "GitHub", clicks: 318, ctr: 10 },
  { platform: "linkedin", title: "LinkedIn", clicks: 264, ctr: 8 },
];

const REFERRERS = [
  { source: "instagram.com", visits: 1820, share: 44 },
  { source: "Direct / QR code", visits: 1034, share: 25 },
  { source: "tiktok.com", visits: 620, share: 15 },
  { source: "x.com", visits: 372, share: 9 },
  { source: "google.com", visits: 290, share: 7 },
];

const PEAK_HOURS = [
  { label: "12a", value: 12 },
  { label: "3a", value: 6 },
  { label: "6a", value: 14 },
  { label: "9a", value: 38 },
  { label: "12p", value: 64 },
  { label: "3p", value: 71 },
  { label: "6p", value: 92 },
  { label: "9p", value: 100 },
];

const RECENT_ACTIVITY = [
  { event: "Link click", detail: "Instagram", location: "Karachi, PK", time: "2 min ago" },
  { event: "Page view", detail: "via instagram.com", location: "London, UK", time: "9 min ago" },
  { event: "Link click", detail: "Portfolio", location: "Berlin, DE", time: "16 min ago" },
  { event: "New subscriber", detail: "ayesha.k@gmail.com", location: "Lahore, PK", time: "31 min ago" },
  { event: "Link click", detail: "YouTube", location: "New York, US", time: "48 min ago" },
  { event: "Page view", detail: "via QR code", location: "Dubai, AE", time: "1 hour ago" },
];

/* ── Charts ── */

function TrafficChart() {
  const max = Math.max(...DAILY_TRAFFIC.map((d) => d.views));
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <div className="flex h-48 items-end gap-1 sm:gap-2">
        {DAILY_TRAFFIC.map((point, index) => (
          <button
            key={point.day}
            type="button"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            aria-label={`${point.day}: ${point.views} views, ${point.clicks} clicks`}
            className="group relative flex h-full flex-1 cursor-pointer items-end"
          >
            {active === index ? (
              <span className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-clad-sm bg-clad-ink px-2 py-1 font-mono text-[10px] font-semibold text-clad-surface">
                {point.views} views · {point.clicks} clicks
              </span>
            ) : null}
            {/* views bar with clicks overlay */}
            <span className="relative flex w-full items-end" style={{ height: "100%" }}>
              <span
                className={cn(
                  "absolute bottom-0 w-full rounded-t-md transition-colors",
                  active === index ? "bg-clad-accent/35" : "bg-clad-accent/15",
                )}
                style={{ height: `${(point.views / max) * 100}%` }}
              />
              <span
                className={cn(
                  "absolute bottom-0 w-full rounded-t-md transition-colors",
                  active === index
                    ? "bg-gradient-to-t from-clad-accent to-clad-accent-mid"
                    : "bg-clad-accent/55",
                )}
                style={{ height: `${(point.clicks / max) * 100}%` }}
              />
            </span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1 sm:gap-2">
        {DAILY_TRAFFIC.map((point, index) => (
          <span
            key={point.day}
            className="flex-1 truncate text-center font-mono text-[9px] uppercase text-clad-ink-muted"
          >
            {index % 2 === 0 ? point.day.split(" ")[1] : ""}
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

function PeakHoursChart() {
  return (
    <div>
      <div className="flex h-28 items-end gap-1.5">
        {PEAK_HOURS.map((hour) => (
          <div
            key={hour.label}
            className="flex h-full flex-1 flex-col items-center justify-end"
            title={`${hour.label}: ${hour.value}% of peak`}
          >
            <span
              className="w-full rounded-t-md bg-gradient-to-t from-clad-copper to-clad-copper-mid opacity-80"
              style={{ height: `${hour.value}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {PEAK_HOURS.map((hour) => (
          <span
            key={hour.label}
            className="flex-1 text-center font-mono text-[9px] uppercase text-clad-ink-muted"
          >
            {hour.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Insight view ── */

export function InsightView() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("30D");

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
          {RANGES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRange(value)}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                range === value
                  ? "bg-clad-surface text-clad-ink shadow-[0_2px_8px_var(--clad-shadow-layer)]"
                  : "text-clad-ink-muted hover:text-clad-ink",
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {/* stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Eye}
          label="Page views"
          value="4,740"
          trend="+18.2%"
          trendLabel="vs. previous period"
        />
        <StatCard
          icon={CursorClick}
          label="Link clicks"
          value="2,281"
          trend="+11.6%"
          trendLabel="vs. previous period"
        />
        <StatCard
          icon={Lightning}
          label="Click-through rate"
          value="48.1%"
          trend="-2.3%"
          trendLabel="vs. previous period"
        />
        <StatCard
          icon={Timer}
          label="Avg. time on page"
          value="42s"
          trend="+6.5%"
          trendLabel="vs. previous period"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* traffic chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Views &amp; clicks</CardTitle>
              <CardDescription>Daily traffic over the last 14 days.</CardDescription>
            </div>
            <Badge variant="pro">
              <ChartLineUp className="h-3 w-3" weight="bold" />
              Trending up
            </Badge>
          </div>
          <TrafficChart />
        </Card>

        {/* peak hours */}
        <Card className="p-6">
          <CardTitle>Peak hours</CardTitle>
          <CardDescription>When your audience is most active.</CardDescription>
          <div className="mt-6">
            <PeakHoursChart />
          </div>
          <div className="mt-6 rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-4 text-center">
            <p className="text-xs leading-relaxed text-clad-ink-muted">
              Most clicks happen between{" "}
              <span className="font-semibold text-clad-ink">6pm – 11pm</span>. Post
              around then for max reach.
            </p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* top links */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Top performing links</CardTitle>
              <CardDescription>Ranked by clicks in the selected period.</CardDescription>
            </div>
          </div>

          <div className="space-y-4">
            {TOP_LINKS.map((link, index) => (
              <div key={link.title} className="flex items-center gap-3">
                <span className="w-5 shrink-0 text-center font-mono text-xs text-clad-ink-muted">
                  {index + 1}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-clad-md border border-clad-border bg-clad-surface-2 text-clad-ink">
                  <PlatformIcon platform={link.platform} className="h-4 w-4" />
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
                      style={{ width: `${link.ctr}%` }}
                    />
                  </div>
                </div>
                <span className="hidden w-12 shrink-0 text-right font-mono text-xs text-clad-ink-muted sm:block">
                  {link.ctr}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* referrers */}
        <Card className="p-6">
          <CardTitle>Top referrers</CardTitle>
          <CardDescription>Where your visitors come from.</CardDescription>
          <div className="mt-5 space-y-3">
            {REFERRERS.map((referrer) => (
              <div
                key={referrer.source}
                className="flex items-center justify-between gap-3 rounded-clad-md border border-clad-border bg-clad-surface-2/60 px-3.5 py-2.5"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-clad-ink">
                  <ArrowSquareOut
                    className="h-3.5 w-3.5 shrink-0 text-clad-ink-muted"
                    weight="bold"
                  />
                  <span className="truncate">{referrer.source}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                  {referrer.visits.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* activity feed */}
      <Card className="p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Live feed of what&apos;s happening on your page.</CardDescription>
          </div>
          <Button variant="ghost" size="sm">
            View all
          </Button>
        </div>

        <div className="divide-y divide-clad-border">
          {RECENT_ACTIVITY.map((activity, index) => (
            <div key={index} className="flex items-center gap-3 py-3">
              <span
                className={cn(
                  "h-2 w-2 shrink-0 rounded-full",
                  activity.event === "New subscriber"
                    ? "bg-clad-success"
                    : activity.event === "Link click"
                      ? "bg-clad-accent"
                      : "bg-clad-copper",
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-clad-ink">
                  <span className="font-semibold">{activity.event}</span>
                  <span className="text-clad-ink-muted"> — {activity.detail}</span>
                </p>
              </div>
              <span className="hidden shrink-0 text-xs text-clad-ink-muted sm:block">
                {activity.location}
              </span>
              <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
