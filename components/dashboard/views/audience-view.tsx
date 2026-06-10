"use client";

import {
  DeviceMobile,
  Desktop,
  DeviceTablet,
  DownloadSimple,
  EnvelopeSimple,
  Globe,
  TrendUp,
  UserPlus,
  UsersThree,
} from "@phosphor-icons/react";
import { useState } from "react";

import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ── Temp data (replace with real analytics later) ── */

const GROWTH_BY_MONTH = [
  { month: "Jul", subscribers: 12 },
  { month: "Aug", subscribers: 28 },
  { month: "Sep", subscribers: 41 },
  { month: "Oct", subscribers: 54 },
  { month: "Nov", subscribers: 78 },
  { month: "Dec", subscribers: 96 },
  { month: "Jan", subscribers: 132 },
  { month: "Feb", subscribers: 158 },
  { month: "Mar", subscribers: 201 },
  { month: "Apr", subscribers: 248 },
  { month: "May", subscribers: 297 },
  { month: "Jun", subscribers: 342 },
];

const RECENT_SUBSCRIBERS = [
  { name: "Ayesha Khan", email: "ayesha.k@gmail.com", source: "Instagram", date: "2 hours ago" },
  { name: "Daniel Reyes", email: "dan.reyes@outlook.com", source: "Direct", date: "5 hours ago" },
  { name: "Mei Lin", email: "meilin.dev@gmail.com", source: "TikTok", date: "Yesterday" },
  { name: "Omar Farouk", email: "omarf@proton.me", source: "X", date: "Yesterday" },
  { name: "Sofia Marquez", email: "sofia.mqz@gmail.com", source: "YouTube", date: "2 days ago" },
  { name: "Jonas Weber", email: "jweber@icloud.com", source: "Instagram", date: "3 days ago" },
];

const TOP_LOCATIONS = [
  { country: "Pakistan", flag: "🇵🇰", visitors: 1240, share: 34 },
  { country: "United States", flag: "🇺🇸", visitors: 890, share: 24 },
  { country: "United Kingdom", flag: "🇬🇧", visitors: 512, share: 14 },
  { country: "Germany", flag: "🇩🇪", visitors: 330, share: 9 },
  { country: "India", flag: "🇮🇳", visitors: 264, share: 7 },
  { country: "Other", flag: "🌍", visitors: 438, share: 12 },
];

const TRAFFIC_SOURCES = [
  { source: "Instagram", share: 42 },
  { source: "Direct / QR", share: 23 },
  { source: "TikTok", share: 15 },
  { source: "X", share: 11 },
  { source: "YouTube", share: 9 },
];

const DEVICES = [
  { label: "Mobile", icon: DeviceMobile, share: 78 },
  { label: "Desktop", icon: Desktop, share: 17 },
  { label: "Tablet", icon: DeviceTablet, share: 5 },
];

/* ── Small building blocks ── */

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

function GrowthChart() {
  const max = Math.max(...GROWTH_BY_MONTH.map((m) => m.subscribers));
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <div className="flex h-44 items-end gap-1.5 sm:gap-2.5">
        {GROWTH_BY_MONTH.map((point, index) => (
          <button
            key={point.month}
            type="button"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            aria-label={`${point.month}: ${point.subscribers} subscribers`}
            className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
          >
            {active === index ? (
              <span className="absolute -top-7 z-10 whitespace-nowrap rounded-full bg-clad-ink px-2 py-0.5 font-mono text-[10px] font-semibold text-clad-surface">
                {point.subscribers}
              </span>
            ) : null}
            <span
              className={cn(
                "w-full rounded-t-md transition-all",
                active === index
                  ? "bg-gradient-to-t from-clad-accent to-clad-accent-mid"
                  : "bg-clad-accent/25 group-hover:bg-clad-accent/40",
              )}
              style={{ height: `${(point.subscribers / max) * 100}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {GROWTH_BY_MONTH.map((point) => (
          <span
            key={point.month}
            className="flex-1 text-center font-mono text-[9px] uppercase text-clad-ink-muted sm:text-[10px]"
          >
            {point.month}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Audience view ── */

export function AudienceView() {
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
          <Button variant="secondary" size="sm">
            <DownloadSimple className="h-4 w-4" weight="duotone" />
            Export CSV
          </Button>
          <Button size="sm">
            <EnvelopeSimple className="h-4 w-4" weight="duotone" />
            Collect emails
          </Button>
        </div>
      </div>

      {/* stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UsersThree}
          label="Total subscribers"
          value="342"
          trend="+15.2%"
          trendLabel="vs. last month"
        />
        <StatCard
          icon={UserPlus}
          label="New this month"
          value="45"
          trend="+8.9%"
          trendLabel="vs. last month"
        />
        <StatCard
          icon={TrendUp}
          label="Growth rate"
          value="12.4%"
          trend="+2.1%"
          trendLabel="monthly average"
        />
        <StatCard
          icon={Globe}
          label="Unique visitors"
          value="3,674"
          trend="-3.4%"
          trendLabel="last 30 days"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* growth chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Subscriber growth</CardTitle>
              <CardDescription>Total subscribers over the last 12 months.</CardDescription>
            </div>
            <Badge variant="pro">+330 this year</Badge>
          </div>
          <GrowthChart />
        </Card>

        {/* devices */}
        <Card className="p-6">
          <CardTitle>Devices</CardTitle>
          <CardDescription>How your audience views your page.</CardDescription>
          <div className="mt-6 space-y-5">
            {DEVICES.map((device) => (
              <div key={device.label}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-clad-ink">
                    <device.icon className="h-4 w-4 text-clad-accent" weight="duotone" />
                    {device.label}
                  </span>
                  <span className="font-mono text-xs text-clad-ink-muted">
                    {device.share}%
                  </span>
                </div>
                <ShareBar value={device.share} />
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-4 text-center">
            <p className="text-xs leading-relaxed text-clad-ink-muted">
              78% of your audience is on mobile — your page is optimized for it.
            </p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* recent subscribers */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Recent subscribers</CardTitle>
              <CardDescription>People who shared their email with you.</CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </div>

          <div className="divide-y divide-clad-border">
            {RECENT_SUBSCRIBERS.map((subscriber) => (
              <div key={subscriber.email} className="flex items-center gap-3 py-3">
                <Avatar name={subscriber.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-clad-ink">
                    {subscriber.name}
                  </p>
                  <p className="truncate font-mono text-xs text-clad-ink-muted">
                    {subscriber.email}
                  </p>
                </div>
                <Badge variant="neutral" className="hidden sm:inline-flex">
                  {subscriber.source}
                </Badge>
                <span className="shrink-0 text-xs text-clad-ink-muted">
                  {subscriber.date}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* locations + sources */}
        <div className="space-y-4">
          <Card className="p-6">
            <CardTitle>Top locations</CardTitle>
            <div className="mt-5 space-y-4">
              {TOP_LOCATIONS.map((location) => (
                <div key={location.country}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-clad-ink">
                      <span aria-hidden>{location.flag}</span>
                      <span className="truncate">{location.country}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-clad-ink-muted">
                      {location.visitors.toLocaleString()}
                    </span>
                  </div>
                  <ShareBar value={location.share} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <CardTitle>Traffic sources</CardTitle>
            <div className="mt-5 space-y-4">
              {TRAFFIC_SOURCES.map((item) => (
                <div key={item.source}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-clad-ink">{item.source}</span>
                    <span className="font-mono text-xs text-clad-ink-muted">
                      {item.share}%
                    </span>
                  </div>
                  <ShareBar
                    value={item.share}
                    className="from-clad-copper to-clad-copper-mid"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
