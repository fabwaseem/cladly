"use client";

import { AudienceSkeleton } from "@/components/dashboard/skeletons/audience-skeleton";
import {
  ChatsCircle,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  DownloadSimple,
  Globe,
  Question,
  TrendUp,
  UserPlus,
  UsersThree,
} from "@phosphor-icons/react";
import {
  formatMonthShort,
  formatMonthYear,
  formatRelativeTime,
} from "@/lib/format/date";
import { useState } from "react";

import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { MonthlyPoint } from "@/lib/analytics/types";
import { countryFlag, countryName } from "@/lib/analytics/track";
import { useAudience } from "@/lib/hooks/use-analytics";
import { usePlan } from "@/lib/hooks/use-plan";
import { useProfile } from "@/lib/hooks/use-profile";
import { cn } from "@/lib/utils";

const DEVICE_ICONS = {
  mobile: DeviceMobile,
  desktop: Desktop,
  tablet: DeviceTablet,
} as const;

function formatTrend(change: number | null): string | undefined {
  if (change === null) return undefined;
  return `${change >= 0 ? "+" : ""}${change}%`;
}

function ShareBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-clad-surface-2">
      <div
        className={cn(
          "h-full rounded-full bg-gradient-to-r from-clad-accent to-clad-accent-mid",
          className,
        )}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-5 text-center">
      <p className="text-xs leading-relaxed text-clad-ink-muted">{children}</p>
    </div>
  );
}

function GrowthChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const max = Math.max(...monthly.map((point) => point.total), 1);
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <div className="flex h-44 items-end gap-1.5 sm:gap-2.5">
        {monthly.map((point, index) => (
          <button
            key={point.month}
            type="button"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            aria-label={`${formatMonthYear(point.month)}: ${point.total} subscribers`}
            className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
          >
            {active === index ? (
              <span className="absolute -top-7 z-10 whitespace-nowrap rounded-full bg-clad-ink px-2 py-0.5 font-mono text-[10px] font-semibold text-clad-surface">
                {point.total} ({point.added >= 0 ? "+" : ""}
                {point.added})
              </span>
            ) : null}
            <span
              className={cn(
                "w-full rounded-t-md transition-all",
                active === index
                  ? "bg-gradient-to-t from-clad-accent to-clad-accent-mid"
                  : "bg-clad-accent/25 group-hover:bg-clad-accent/40",
              )}
              style={{ height: `${Math.max((point.total / max) * 100, 2)}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {monthly.map((point) => (
          <span
            key={point.month}
            className="flex-1 text-center font-mono text-[9px] uppercase text-clad-ink-muted sm:text-[10px]"
          >
            {formatMonthShort(point.month)}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Audience view ── */

export function AudienceView() {
  const { data: profile } = useProfile();
  const { canUse } = usePlan();
  const { openUpgrade } = usePlanGate();
  const { data: audience, isPending, isError } = useAudience();

  if (!canUse("audienceDashboard")) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            Audience
          </h1>
          <p className="mt-1 text-sm text-clad-ink-muted">
            Subscriber growth, contact messages, and export tools.
          </p>
        </div>
        <Card className="p-8 text-center">
          <CardTitle>Upgrade to Pro</CardTitle>
          <CardDescription className="mt-2">
            Email collection, contact inbox, and CSV export are available on Pro
            and Business plans.
          </CardDescription>
          <Button className="mt-6" size="sm" onClick={() => openUpgrade({ feature: "audienceDashboard" })}>
            View plans
          </Button>
        </Card>
      </div>
    );
  }

  function handleExport() {
    if (!profile?.id) return;
    window.location.href = `/api/audience/export?profileId=${encodeURIComponent(profile.id)}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            Audience
          </h1>
          <p className="mt-1 text-sm text-clad-ink-muted">
            Who&apos;s visiting and subscribing to your page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExport}
            disabled={!audience || audience.totalSubscribers === 0}
          >
            <DownloadSimple className="h-4 w-4" weight="duotone" />
            Export CSV
          </Button>
        </div>
      </div>

      {isPending ? (
        <AudienceSkeleton />
      ) : isError || !audience ? (
        <EmptyHint>Could not load audience data. Try refreshing.</EmptyHint>
      ) : (
        <>
          {/* stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={UsersThree}
              label="Total subscribers"
              value={audience.totalSubscribers.toLocaleString()}
            />
            <StatCard
              icon={UserPlus}
              label="New this month"
              value={audience.newThisMonth.value.toLocaleString()}
              trend={formatTrend(audience.newThisMonth.change)}
              trendLabel="vs. last month"
            />
            <StatCard
              icon={TrendUp}
              label="Growth rate"
              value={
                audience.growthRate === null ? "—" : `${audience.growthRate}%`
              }
              trendLabel="monthly average"
            />
            <StatCard
              icon={Globe}
              label="Unique visitors"
              value={audience.uniqueVisitors30d.value.toLocaleString()}
              trend={formatTrend(audience.uniqueVisitors30d.change)}
              trendLabel="last 30 days"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* growth chart */}
            <Card className="p-6 lg:col-span-2">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Subscriber growth</CardTitle>
                  <CardDescription>
                    Total subscribers over the last 12 months.
                  </CardDescription>
                </div>
                {audience.monthly.length > 0 ? (
                  <Badge variant="pro">
                    +
                    {audience.monthly.reduce(
                      (sum, point) => sum + point.added,
                      0,
                    )}{" "}
                    this year
                  </Badge>
                ) : null}
              </div>
              {audience.totalSubscribers === 0 ? (
                <EmptyHint>
                  No subscribers yet. Add a Newsletter block to your page to
                  start collecting emails from your visitors.
                </EmptyHint>
              ) : (
                <GrowthChart monthly={audience.monthly} />
              )}
            </Card>

            {/* devices */}
            <Card className="p-6">
              <CardTitle>Devices</CardTitle>
              <CardDescription>How your audience views your page.</CardDescription>
              <div className="mt-6 space-y-5">
                {audience.devices.length === 0 ? (
                  <EmptyHint>No visits recorded yet.</EmptyHint>
                ) : (
                  audience.devices.map((device) => {
                    const Icon =
                      DEVICE_ICONS[device.label as keyof typeof DEVICE_ICONS] ??
                      Question;
                    return (
                      <div key={device.label}>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-sm font-medium capitalize text-clad-ink">
                            <Icon
                              className="h-4 w-4 text-clad-accent"
                              weight="duotone"
                            />
                            {device.label}
                          </span>
                          <span className="font-mono text-xs text-clad-ink-muted">
                            {device.share}%
                          </span>
                        </div>
                        <ShareBar value={device.share} />
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* recent subscribers */}
            <Card className="p-6 lg:col-span-2">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Recent subscribers</CardTitle>
                  <CardDescription>
                    People who shared their email with you.
                  </CardDescription>
                </div>
              </div>

              {audience.recentSubscribers.length === 0 ? (
                <EmptyHint>
                  Subscribers will show up here once people join your list.
                </EmptyHint>
              ) : (
                <div className="divide-y divide-clad-border">
                  {audience.recentSubscribers.map((subscriber) => (
                    <div
                      key={subscriber.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <Avatar
                        name={subscriber.name ?? subscriber.email}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-clad-ink">
                          {subscriber.name ?? subscriber.email.split("@")[0]}
                        </p>
                        <p className="truncate font-mono text-xs text-clad-ink-muted">
                          {subscriber.email}
                        </p>
                      </div>
                      <Badge variant="neutral" className="hidden sm:inline-flex">
                        {subscriber.source ?? "Direct"}
                      </Badge>
                      <span className="shrink-0 text-xs text-clad-ink-muted">
                        {formatRelativeTime(subscriber.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* locations + sources */}
            <div className="space-y-4">
              <Card className="p-6">
                <CardTitle>Top locations</CardTitle>
                <div className="mt-5 space-y-4">
                  {audience.countries.length === 0 ? (
                    <EmptyHint>No location data yet.</EmptyHint>
                  ) : (
                    audience.countries.map((location) => (
                      <div key={location.code ?? "unknown"}>
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                          <span className="flex min-w-0 items-center gap-2 font-medium text-clad-ink">
                            <span aria-hidden>{countryFlag(location.code)}</span>
                            <span className="truncate">
                              {countryName(location.code)}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                            {location.count.toLocaleString()}
                          </span>
                        </div>
                        <ShareBar value={location.share} />
                      </div>
                    ))
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <CardTitle>Traffic sources</CardTitle>
                <div className="mt-5 space-y-4">
                  {audience.sources.length === 0 ? (
                    <EmptyHint>No traffic data yet.</EmptyHint>
                  ) : (
                    audience.sources.map((item) => (
                      <div key={item.label}>
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                          <span className="font-medium text-clad-ink">
                            {item.label}
                          </span>
                          <span className="font-mono text-xs text-clad-ink-muted">
                            {item.share}%
                          </span>
                        </div>
                        <ShareBar
                          value={item.share}
                          className="from-clad-copper to-clad-copper-mid"
                        />
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* contact messages */}
          <Card className="p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ChatsCircle
                    className="h-5 w-5 text-clad-accent"
                    weight="duotone"
                  />
                  Contact messages
                </CardTitle>
                <CardDescription>
                  Messages sent through the contact form on your page.
                </CardDescription>
              </div>
            </div>

            {audience.contactSubmissions.length === 0 ? (
              <EmptyHint>
                No messages yet. Add a Contact Form block to your page so
                visitors can reach you.
              </EmptyHint>
            ) : (
              <div className="divide-y divide-clad-border">
                {audience.contactSubmissions.map((submission) => (
                  <div key={submission.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Avatar
                        name={submission.name ?? submission.email ?? "Visitor"}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-clad-ink">
                          {submission.name ?? "Anonymous"}
                          {submission.country ? (
                            <span className="ml-1.5" aria-hidden>
                              {countryFlag(submission.country)}
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate font-mono text-xs text-clad-ink-muted">
                          {[submission.email, submission.phone]
                            .filter(Boolean)
                            .join(" · ") || "No contact details"}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-clad-ink-muted">
                        {formatRelativeTime(submission.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2.5 whitespace-pre-wrap rounded-clad-md bg-clad-surface-2/70 px-3.5 py-2.5 text-sm leading-relaxed text-clad-ink">
                      {submission.message}
                    </p>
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
