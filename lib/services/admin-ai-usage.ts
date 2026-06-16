import "server-only";

import type {
  AdminAiUsageRange,
  AdminAiUsageStatsDto,
} from "@/lib/admin/ai-usage-types";
import { prisma } from "@/lib/prisma";

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildDateRange(days: AdminAiUsageRange): string[] {
  const today = startOfDay(new Date());
  const dates: string[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(isoDate(d));
  }

  return dates;
}

function decimalToNumber(value: { toNumber(): number } | number): number {
  return typeof value === "number" ? value : value.toNumber();
}

export async function getAdminAiUsageStats(
  rangeDays: AdminAiUsageRange,
): Promise<AdminAiUsageStatsDto> {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (rangeDays - 1));

  const logs = await prisma.aiApiUsageLog.findMany({
    where: { createdAt: { gte: since } },
    include: {
      user: {
        select: { id: true, email: true, name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const dateKeys = buildDateRange(rangeDays);
  const dailyMap = new Map(
    dateKeys.map((date) => [
      date,
      { date, requests: 0, tokens: 0, costUsd: 0, credits: 0 },
    ]),
  );

  const featureMap = new Map<
    string,
    { feature: string; requests: number; tokens: number; costUsd: number; credits: number }
  >();

  const userMap = new Map<
    string,
    AdminAiUsageStatsDto["topUsers"][number]
  >();

  let successRequests = 0;
  let errorRequests = 0;
  let totalTokens = 0;
  let totalCostUsd = 0;
  let totalCredits = 0;

  for (const log of logs) {
    const dateKey = isoDate(log.createdAt);
    const costUsd = decimalToNumber(log.estimatedCostUsd);
    const tokens = log.totalTokens ?? 0;

    const daily = dailyMap.get(dateKey);
    if (daily) {
      daily.requests += 1;
      daily.tokens += tokens;
      daily.costUsd += costUsd;
      daily.credits += log.creditsCharged;
    }

    const featureEntry = featureMap.get(log.feature) ?? {
      feature: log.feature,
      requests: 0,
      tokens: 0,
      costUsd: 0,
      credits: 0,
    };
    featureEntry.requests += 1;
    featureEntry.tokens += tokens;
    featureEntry.costUsd += costUsd;
    featureEntry.credits += log.creditsCharged;
    featureMap.set(log.feature, featureEntry);

    const userEntry = userMap.get(log.userId) ?? {
      userId: log.userId,
      email: log.user.email,
      name: log.user.name,
      requests: 0,
      tokens: 0,
      costUsd: 0,
      credits: 0,
    };
    userEntry.requests += 1;
    userEntry.tokens += tokens;
    userEntry.costUsd += costUsd;
    userEntry.credits += log.creditsCharged;
    userMap.set(log.userId, userEntry);

    if (log.status === "success") {
      successRequests += 1;
    } else {
      errorRequests += 1;
    }

    totalTokens += tokens;
    totalCostUsd += costUsd;
    totalCredits += log.creditsCharged;
  }

  const topUsers = [...userMap.values()]
    .sort((a, b) => b.costUsd - a.costUsd)
    .slice(0, 20);

  const recentRequests = logs.slice(0, 50).map((log) => ({
    id: log.id,
    userId: log.userId,
    userEmail: log.user.email,
    userName: log.user.name,
    feature: log.feature,
    model: log.model,
    status: log.status,
    inputTokens: log.inputTokens,
    outputTokens: log.outputTokens,
    totalTokens: log.totalTokens,
    estimatedCostUsd: decimalToNumber(log.estimatedCostUsd),
    creditsCharged: log.creditsCharged,
    latencyMs: log.latencyMs,
    errorCode: log.errorCode,
    errorMessage: log.errorMessage,
    createdAt: log.createdAt.toISOString(),
  }));

  return {
    rangeDays,
    totals: {
      requests: logs.length,
      successRequests,
      errorRequests,
      tokens: totalTokens,
      costUsd: Math.round(totalCostUsd * 1_000_000) / 1_000_000,
      creditsCharged: totalCredits,
    },
    daily: dateKeys.map((date) => dailyMap.get(date)!),
    byFeature: [...featureMap.values()].sort((a, b) => b.requests - a.requests),
    topUsers,
    recentRequests,
  };
}

export async function getUserAiUsageSummary(userId: string) {
  const [totals, recent] = await Promise.all([
    prisma.aiApiUsageLog.aggregate({
      where: { userId },
      _count: { _all: true },
      _sum: {
        totalTokens: true,
        creditsCharged: true,
        estimatedCostUsd: true,
      },
    }),
    prisma.aiApiUsageLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        feature: true,
        model: true,
        status: true,
        totalTokens: true,
        estimatedCostUsd: true,
        creditsCharged: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    totalRequests: totals._count._all,
    totalTokens: totals._sum.totalTokens ?? 0,
    totalCredits: totals._sum.creditsCharged ?? 0,
    totalCostUsd: totals._sum.estimatedCostUsd
      ? decimalToNumber(totals._sum.estimatedCostUsd)
      : 0,
    recentRequests: recent.map((row) => ({
      id: row.id,
      feature: row.feature,
      model: row.model,
      status: row.status,
      totalTokens: row.totalTokens,
      estimatedCostUsd: decimalToNumber(row.estimatedCostUsd),
      creditsCharged: row.creditsCharged,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}
