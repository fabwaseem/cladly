import "server-only";

import type { PlanTier } from "@/lib/billing/tiers";
import { billingIntervalFromPriceId } from "@/lib/billing/stripe";
import type {
  AdminDailyPoint,
  AdminDualDailyPoint,
  AdminPlatformStatsDto,
  AdminShareItem,
  AdminStatsRange,
} from "@/lib/admin/types";
import { countryName, referrerLabel } from "@/lib/analytics/track";
import { prisma } from "@/lib/prisma";

const PLAN_MRR_USD: Record<"pro" | "business", { monthly: number; yearly: number }> = {
  pro: { monthly: 9, yearly: 86 / 12 },
  business: { monthly: 24, yearly: 230 / 12 },
};

const ACTIVE_SUB_STATUSES = ["active", "trialing", "past_due"] as const;

function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function kpi(value: number | string, current: number, previous: number) {
  return {
    value,
    change: typeof value === "string" ? null : percentChange(current, previous),
  };
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function buildDateRange(days: AdminStatsRange): string[] {
  const today = startOfDay(new Date());
  const dates: string[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(isoDate(d));
  }

  return dates;
}

function mrrForSubscription(stripePriceId: string, plan: PlanTier): number {
  if (plan !== "pro" && plan !== "business") return 0;

  const interval = billingIntervalFromPriceId(stripePriceId);
  const rates = PLAN_MRR_USD[plan];
  return interval === "yearly" ? rates.yearly : rates.monthly;
}

function subscriptionActiveOnDay(
  sub: {
    createdAt: Date;
    updatedAt: Date;
    status: string;
  },
  dayEnd: Date,
): boolean {
  if (sub.createdAt > dayEnd) return false;

  if (ACTIVE_SUB_STATUSES.includes(sub.status as (typeof ACTIVE_SUB_STATUSES)[number])) {
    return true;
  }

  if (sub.status === "canceled") {
    return sub.updatedAt > dayEnd;
  }

  return false;
}

function toShares(
  rows: { label: string; count: number }[],
  limit = 8,
): AdminShareItem[] {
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

export async function getPlatformStats(
  rangeDays: AdminStatsRange,
): Promise<AdminPlatformStatsDto> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const rangeStart = new Date(todayStart);
  rangeStart.setDate(rangeStart.getDate() - (rangeDays - 1));

  const prevRangeStart = new Date(rangeStart);
  prevRangeStart.setDate(prevRangeStart.getDate() - rangeDays);

  const dateKeys = buildDateRange(rangeDays);

  const [
    totalUsers,
    totalUsersPrev,
    newUsersToday,
    newUsersTodayPrev,
    profilesCount,
    profilesCountPrev,
    totalViews,
    totalViewsPrev,
    viewsInRange,
    proSubscribers,
    proSubscribersPrev,
    allSubscriptions,
    paidUserIds,
    verifiedUsers,
    sessionsInRange,
    usersByDay,
    viewsByDay,
    referrerRows,
    deviceRows,
    countryRows,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { lt: rangeStart } } }),
    prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(todayStart.getTime() - 86_400_000),
          lt: todayStart,
        },
      },
    }),
    prisma.profile.count(),
    prisma.profile.count({ where: { createdAt: { lt: rangeStart } } }),
    prisma.profileView.count(),
    prisma.profileView.count({ where: { createdAt: { lt: rangeStart } } }),
    prisma.profileView.findMany({
      where: { createdAt: { gte: rangeStart } },
      select: { createdAt: true },
    }),
    prisma.subscription.count({
      where: { status: { in: [...ACTIVE_SUB_STATUSES] }, plan: "pro" },
    }),
    prisma.subscription.count({
      where: {
        status: { in: [...ACTIVE_SUB_STATUSES] },
        plan: "pro",
        createdAt: { lt: rangeStart },
      },
    }),
    prisma.subscription.findMany({
      select: {
        createdAt: true,
        updatedAt: true,
        status: true,
        plan: true,
        stripePriceId: true,
        userId: true,
      },
    }),
    prisma.subscription.findMany({
      where: { plan: { in: ["pro", "business"] } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    prisma.user.count({ where: { emailVerified: true } }),
    prisma.session.findMany({
      where: { createdAt: { gte: rangeStart } },
      select: { userId: true, createdAt: true },
    }),
    prisma.user.findMany({
      where: { createdAt: { gte: rangeStart } },
      select: { createdAt: true },
    }),
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT DATE("createdAt") AS day, COUNT(*)::bigint AS count
      FROM profile_view
      WHERE "createdAt" >= ${rangeStart}
      GROUP BY DATE("createdAt")
      ORDER BY day ASC
    `,
    prisma.profileView.groupBy({
      by: ["referrerHost"],
      where: { createdAt: { gte: rangeStart } },
      _count: { id: true },
    }),
    prisma.profileView.groupBy({
      by: ["deviceType"],
      where: { createdAt: { gte: rangeStart } },
      _count: { id: true },
    }),
    prisma.profileView.groupBy({
      by: ["country"],
      where: { createdAt: { gte: rangeStart } },
      _count: { id: true },
    }),
  ]);

  const activeSubs = allSubscriptions.filter((sub) =>
    ACTIVE_SUB_STATUSES.includes(sub.status as (typeof ACTIVE_SUB_STATUSES)[number]),
  );

  const currentMrr = activeSubs.reduce(
    (sum, sub) => sum + mrrForSubscription(sub.stripePriceId, sub.plan),
    0,
  );

  const activeSubsPrev = allSubscriptions.filter(
    (sub) =>
      sub.createdAt < rangeStart &&
      ACTIVE_SUB_STATUSES.includes(sub.status as (typeof ACTIVE_SUB_STATUSES)[number]),
  );
  const prevMrr = activeSubsPrev.reduce(
    (sum, sub) => sum + mrrForSubscription(sub.stripePriceId, sub.plan),
    0,
  );

  const mauUserIds = new Set(sessionsInRange.map((s) => s.userId));
  const prevMauSessions = await prisma.session.findMany({
    where: {
      createdAt: { gte: prevRangeStart, lt: rangeStart },
    },
    select: { userId: true },
  });
  const prevMauUserIds = new Set(prevMauSessions.map((s) => s.userId));

  const canceledInRange = allSubscriptions.filter(
    (sub) => sub.status === "canceled" && sub.updatedAt >= rangeStart,
  ).length;
  const activeAtRangeStart = allSubscriptions.filter((sub) => {
    const dayBeforeRange = new Date(rangeStart.getTime() - 1);
    return subscriptionActiveOnDay(sub, dayBeforeRange);
  }).length;
  const churnRate =
    activeAtRangeStart + canceledInRange > 0
      ? Math.round((canceledInRange / (activeAtRangeStart + canceledInRange)) * 1000) / 10
      : 0;

  const prevCanceled = allSubscriptions.filter(
    (sub) =>
      sub.status === "canceled" &&
      sub.updatedAt >= prevRangeStart &&
      sub.updatedAt < rangeStart,
  ).length;
  const activeAtPrevRangeStart = allSubscriptions.filter((sub) => {
    const dayBefore = new Date(prevRangeStart.getTime() - 1);
    return subscriptionActiveOnDay(sub, dayBefore);
  }).length;
  const prevChurnRate =
    activeAtPrevRangeStart + prevCanceled > 0
      ? Math.round((prevCanceled / (activeAtPrevRangeStart + prevCanceled)) * 1000) / 10
      : 0;

  const conversionRate =
    totalUsers > 0
      ? Math.round((paidUserIds.length / totalUsers) * 1000) / 10
      : 0;
  const paidUsersBeforeRange = await prisma.subscription.findMany({
    where: {
      plan: { in: ["pro", "business"] },
      createdAt: { lt: rangeStart },
    },
    select: { userId: true },
    distinct: ["userId"],
  });
  const conversionRatePrev =
    totalUsersPrev > 0
      ? Math.round((paidUsersBeforeRange.length / totalUsersPrev) * 1000) / 10
      : 0;

  const usersCreatedByDay = new Map<string, number>();
  for (const user of usersByDay) {
    const key = isoDate(user.createdAt);
    usersCreatedByDay.set(key, (usersCreatedByDay.get(key) ?? 0) + 1);
  }

  let cumulativeUsers = totalUsers - usersByDay.length;

  const userGrowth: AdminDualDailyPoint[] = dateKeys.map((date) => {
    const daily = usersCreatedByDay.get(date) ?? 0;
    cumulativeUsers += daily;
    return {
      date,
      primary: daily,
      secondary: cumulativeUsers,
    };
  });

  const dauByDay = new Map<string, Set<string>>();
  for (const session of sessionsInRange) {
    const key = isoDate(session.createdAt);
    if (!dauByDay.has(key)) dauByDay.set(key, new Set());
    dauByDay.get(key)!.add(session.userId);
  }

  const dailyActiveUsers: AdminDailyPoint[] = dateKeys.map((date) => ({
    date,
    value: dauByDay.get(date)?.size ?? 0,
  }));

  const viewsDayMap = new Map<string, number>();
  for (const row of viewsByDay) {
    viewsDayMap.set(isoDate(row.day), Number(row.count));
  }

  const pageViews: AdminDailyPoint[] = dateKeys.map((date) => ({
    date,
    value: viewsDayMap.get(date) ?? 0,
  }));

  const revenueGrowth: AdminDailyPoint[] = dateKeys.map((date) => {
    const dayEnd = new Date(`${date}T23:59:59.999Z`);
    const mrr = allSubscriptions
      .filter((sub) => subscriptionActiveOnDay(sub, dayEnd))
      .reduce((sum, sub) => sum + mrrForSubscription(sub.stripePriceId, sub.plan), 0);
    return { date, value: Math.round(mrr * 100) / 100 };
  });

  const subscriptionGrowth: AdminDailyPoint[] = dateKeys.map((date) => {
    const dayEnd = new Date(`${date}T23:59:59.999Z`);
    const count = allSubscriptions.filter(
      (sub) =>
        subscriptionActiveOnDay(sub, dayEnd) &&
        (sub.plan === "pro" || sub.plan === "business"),
    ).length;
    return { date, value: count };
  });

  const viewsInPrevRange = totalViews - totalViewsPrev - viewsInRange.length;

  return {
    rangeDays,
    kpis: {
      totalUsers: kpi(totalUsers, totalUsers, totalUsersPrev),
      activeUsers: kpi(mauUserIds.size, mauUserIds.size, prevMauUserIds.size),
      newUsersToday: kpi(newUsersToday, newUsersToday, newUsersTodayPrev),
      proSubscribers: kpi(proSubscribers, proSubscribers, proSubscribersPrev),
      revenue: kpi(
        `$${Math.round(currentMrr).toLocaleString()}`,
        currentMrr,
        prevMrr,
      ),
      mrr: kpi(
        `$${Math.round(currentMrr).toLocaleString()}`,
        currentMrr,
        prevMrr,
      ),
      arr: kpi(
        `$${Math.round(currentMrr * 12).toLocaleString()}`,
        currentMrr * 12,
        prevMrr * 12,
      ),
      churnRate: kpi(`${churnRate}%`, churnRate, prevChurnRate),
      conversionRate: kpi(
        verifiedUsers > 0
          ? `${Math.round((paidUserIds.length / verifiedUsers) * 1000) / 10}%`
          : `${conversionRate}%`,
        conversionRate,
        conversionRatePrev,
      ),
      totalBioPages: kpi(profilesCount, profilesCount, profilesCountPrev),
      totalViews: kpi(
        totalViews,
        viewsInRange.length,
        viewsInPrevRange > 0 ? viewsInPrevRange : 0,
      ),
      storageUsage: { value: "Not tracked", change: null },
    },
    charts: {
      userGrowth,
      revenueGrowth,
      subscriptionGrowth,
      dailyActiveUsers,
      pageViews,
      topTrafficSources: toShares(
        referrerRows.map((row) => ({
          label: referrerLabel(row.referrerHost),
          count: row._count.id,
        })),
      ),
      deviceDistribution: toShares(
        deviceRows.map((row) => ({
          label: row.deviceType
            ? row.deviceType.charAt(0).toUpperCase() + row.deviceType.slice(1)
            : "Unknown",
          count: row._count.id,
        })),
      ),
      countryDistribution: toShares(
        countryRows.map((row) => ({
          label: countryName(row.country),
          count: row._count.id,
        })),
      ),
    },
  };
}
