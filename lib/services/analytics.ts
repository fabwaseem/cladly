import "server-only";

import type {
  ActivityItem,
  AudienceDto,
  ContactSubmissionDto,
  CountryItem,
  DailyPoint,
  InsightsDto,
  MonthlyPoint,
  ShareItem,
  SubscriberDto,
  TopLinkItem,
  TrendStat,
} from "@/lib/analytics/types";
import { referrerLabel } from "@/lib/analytics/track";
import { prisma } from "@/lib/prisma";

function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function trend(current: number, previous: number): TrendStat {
  return { value: current, change: percentChange(current, previous) };
}

function toShares(
  rows: { label: string; count: number }[],
  limit = 6,
): ShareItem[] {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) return [];

  return rows
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((row) => ({
      label: row.label,
      count: row.count,
      share: Math.round((row.count / total) * 100),
    }));
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/* ── Insights (views, clicks, links, referrers) ── */

export async function getInsights(
  profileId: string,
  days: number | null,
): Promise<InsightsDto> {
  const now = new Date();
  const since =
    days === null
      ? new Date(0)
      : new Date(now.getTime() - days * 86_400_000);
  const prevSince =
    days === null
      ? new Date(now.getTime() - 60 * 86_400_000)
      : new Date(now.getTime() - days * 2 * 86_400_000);
  const prevUntil =
    days === null
      ? new Date(now.getTime() - 30 * 86_400_000)
      : since;
  const chartDays = days ?? 90;
  const chartSince =
    days === null
      ? new Date(now.getTime() - chartDays * 86_400_000)
      : since;

  const [
    views,
    prevViews,
    clicks,
    prevClicks,
    uniqueRows,
    prevUniqueRows,
    dailyViews,
    dailyClicks,
    hourlyRows,
    linkRows,
    referrerRows,
    recentViews,
    recentClicks,
    recentSubs,
  ] = await Promise.all([
    prisma.profileView.count({
      where: { profileId, createdAt: { gte: since } },
    }),
    prisma.profileView.count({
      where: { profileId, createdAt: { gte: prevSince, lt: prevUntil } },
    }),
    prisma.linkClick.count({
      where: { profileId, createdAt: { gte: since } },
    }),
    prisma.linkClick.count({
      where: { profileId, createdAt: { gte: prevSince, lt: prevUntil } },
    }),
    prisma.profileView.findMany({
      where: { profileId, createdAt: { gte: since } },
      distinct: ["ipAddress"],
      select: { id: true },
    }),
    prisma.profileView.findMany({
      where: { profileId, createdAt: { gte: prevSince, lt: prevUntil } },
      distinct: ["ipAddress"],
      select: { id: true },
    }),
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day, count(*) AS count
      FROM "profile_view"
      WHERE "profileId" = ${profileId} AND "createdAt" >= ${chartSince}
      GROUP BY 1
    `,
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day, count(*) AS count
      FROM "link_click"
      WHERE "profileId" = ${profileId} AND "createdAt" >= ${chartSince}
      GROUP BY 1
    `,
    prisma.$queryRaw<{ hour: number; count: bigint }[]>`
      SELECT extract(hour FROM "createdAt")::int AS hour, count(*) AS count
      FROM "profile_view"
      WHERE "profileId" = ${profileId} AND "createdAt" >= ${since}
      GROUP BY 1
    `,
    prisma.linkClick.groupBy({
      by: ["blockId", "linkTitle", "linkPlatform"],
      where: { profileId, createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.profileView.groupBy({
      by: ["referrerHost"],
      where: { profileId, createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.profileView.findMany({
      where: { profileId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { referrerHost: true, country: true, createdAt: true },
    }),
    prisma.linkClick.findMany({
      where: { profileId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { linkTitle: true, country: true, createdAt: true },
    }),
    prisma.subscriber.findMany({
      where: { profileId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { email: true, country: true, createdAt: true },
    }),
  ]);

  // Daily series — fill every day in range so charts have no gaps.
  const viewsByDay = new Map(
    dailyViews.map((row) => [isoDate(row.day), Number(row.count)]),
  );
  const clicksByDay = new Map(
    dailyClicks.map((row) => [isoDate(row.day), Number(row.count)]),
  );

  const daily: DailyPoint[] = [];
  for (let i = chartDays - 1; i >= 0; i -= 1) {
    const date = isoDate(new Date(now.getTime() - i * 86_400_000));
    daily.push({
      date,
      views: viewsByDay.get(date) ?? 0,
      clicks: clicksByDay.get(date) ?? 0,
    });
  }

  const hourly = Array.from({ length: 24 }, () => 0);
  for (const row of hourlyRows) {
    if (row.hour >= 0 && row.hour < 24) {
      hourly[row.hour] = Number(row.count);
    }
  }

  const totalLinkClicks = linkRows.reduce(
    (sum, row) => sum + row._count._all,
    0,
  );
  const topLinks: TopLinkItem[] = linkRows
    .sort((a, b) => b._count._all - a._count._all)
    .slice(0, 6)
    .map((row) => ({
      blockId: row.blockId,
      title: row.linkTitle,
      platform: row.linkPlatform,
      clicks: row._count._all,
      share:
        totalLinkClicks === 0
          ? 0
          : Math.round((row._count._all / totalLinkClicks) * 100),
    }));

  const referrers = toShares(
    referrerRows.map((row) => ({
      label: referrerLabel(row.referrerHost),
      count: row._count._all,
    })),
  );

  const activity: ActivityItem[] = [
    ...recentViews.map((view) => ({
      type: "view" as const,
      detail: view.referrerHost
        ? `via ${referrerLabel(view.referrerHost)}`
        : "Direct visit",
      country: view.country,
      at: view.createdAt.toISOString(),
    })),
    ...recentClicks.map((click) => ({
      type: "click" as const,
      detail: click.linkTitle,
      country: click.country,
      at: click.createdAt.toISOString(),
    })),
    ...recentSubs.map((sub) => ({
      type: "subscriber" as const,
      detail: sub.email,
      country: sub.country,
      at: sub.createdAt.toISOString(),
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 10);

  const ctr = views === 0 ? 0 : Math.round((clicks / views) * 1000) / 10;
  const prevCtr =
    prevViews === 0 ? 0 : Math.round((prevClicks / prevViews) * 1000) / 10;

  return {
    days,
    views: trend(views, prevViews),
    clicks: trend(clicks, prevClicks),
    uniqueVisitors: trend(uniqueRows.length, prevUniqueRows.length),
    ctr: { value: ctr, change: percentChange(ctr, prevCtr) },
    daily,
    hourly,
    topLinks,
    referrers,
    activity,
  };
}

/* ── Audience (subscribers, devices, locations) ── */

export async function getAudience(profileId: string): Promise<AudienceDto> {
  const now = new Date();
  const since30 = new Date(now.getTime() - 30 * 86_400_000);
  const since60 = new Date(now.getTime() - 60 * 86_400_000);
  const monthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  const prevMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
  );
  const yearAgo = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1),
  );

  const [
    totalSubscribers,
    subsBeforeChartStart,
    newThisMonth,
    newPrevMonth,
    monthlyRows,
    recentRows,
    contactRows,
    unique30Rows,
    uniquePrev30Rows,
    deviceRows,
    countryRows,
    sourceRows,
  ] = await Promise.all([
    prisma.subscriber.count({ where: { profileId } }),
    prisma.subscriber.count({
      where: { profileId, createdAt: { lt: yearAgo } },
    }),
    prisma.subscriber.count({
      where: { profileId, createdAt: { gte: monthStart } },
    }),
    prisma.subscriber.count({
      where: {
        profileId,
        createdAt: { gte: prevMonthStart, lt: monthStart },
      },
    }),
    prisma.$queryRaw<{ month: Date; count: bigint }[]>`
      SELECT date_trunc('month', "createdAt") AS month, count(*) AS count
      FROM "subscriber"
      WHERE "profileId" = ${profileId} AND "createdAt" >= ${yearAgo}
      GROUP BY 1
    `,
    prisma.subscriber.findMany({
      where: { profileId },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.contactSubmission.findMany({
      where: { profileId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.profileView.findMany({
      where: { profileId, createdAt: { gte: since30 } },
      distinct: ["ipAddress"],
      select: { id: true },
    }),
    prisma.profileView.findMany({
      where: { profileId, createdAt: { gte: since60, lt: since30 } },
      distinct: ["ipAddress"],
      select: { id: true },
    }),
    prisma.profileView.groupBy({
      by: ["deviceType"],
      where: { profileId, createdAt: { gte: since30 } },
      _count: { _all: true },
    }),
    prisma.profileView.groupBy({
      by: ["country"],
      where: { profileId, createdAt: { gte: since30 } },
      _count: { _all: true },
    }),
    prisma.profileView.groupBy({
      by: ["referrerHost"],
      where: { profileId, createdAt: { gte: since30 } },
      _count: { _all: true },
    }),
  ]);

  // Cumulative monthly growth over the last 12 months.
  const addedByMonth = new Map(
    monthlyRows.map((row) => [
      row.month.toISOString().slice(0, 7),
      Number(row.count),
    ]),
  );

  const monthly: MonthlyPoint[] = [];
  let running = subsBeforeChartStart;
  for (let i = 11; i >= 0; i -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1),
    );
    const key = date.toISOString().slice(0, 7);
    const added = addedByMonth.get(key) ?? 0;
    running += added;
    monthly.push({ month: key, total: running, added });
  }

  const recentSubscribers: SubscriberDto[] = recentRows.map((sub) => ({
    id: sub.id,
    email: sub.email,
    name: sub.name,
    source: sub.source ? referrerLabel(sub.source) : null,
    country: sub.country,
    createdAt: sub.createdAt.toISOString(),
  }));

  const contactSubmissions: ContactSubmissionDto[] = contactRows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    country: row.country,
    createdAt: row.createdAt.toISOString(),
  }));

  const devices = toShares(
    deviceRows.map((row) => ({
      label: row.deviceType ?? "unknown",
      count: row._count._all,
    })),
    4,
  );

  const countryTotal = countryRows.reduce(
    (sum, row) => sum + row._count._all,
    0,
  );
  const countries: CountryItem[] = countryRows
    .sort((a, b) => b._count._all - a._count._all)
    .slice(0, 6)
    .map((row) => ({
      code: row.country,
      count: row._count._all,
      share:
        countryTotal === 0
          ? 0
          : Math.round((row._count._all / countryTotal) * 100),
    }));

  const sources = toShares(
    sourceRows.map((row) => ({
      label: referrerLabel(row.referrerHost),
      count: row._count._all,
    })),
  );

  const startOfYearTotal = monthly[0]?.total ?? 0;
  const growthRate =
    startOfYearTotal > 0
      ? Math.round(
          (Math.pow(totalSubscribers / startOfYearTotal, 1 / 12) - 1) * 1000,
        ) / 10
      : null;

  return {
    totalSubscribers,
    newThisMonth: trend(newThisMonth, newPrevMonth),
    growthRate,
    uniqueVisitors30d: trend(unique30Rows.length, uniquePrev30Rows.length),
    monthly,
    recentSubscribers,
    contactSubmissions,
    devices,
    countries,
    sources,
  };
}

export function subscribersToCsv(
  subscribers: {
    email: string;
    name: string | null;
    source: string | null;
    country: string | null;
    createdAt: Date;
  }[],
): string {
  const escape = (value: string) =>
    /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

  const rows = [
    ["email", "name", "source", "country", "subscribed_at"],
    ...subscribers.map((sub) => [
      sub.email,
      sub.name ?? "",
      sub.source ?? "",
      sub.country ?? "",
      sub.createdAt.toISOString(),
    ]),
  ];

  return rows.map((row) => row.map(escape).join(",")).join("\n");
}
