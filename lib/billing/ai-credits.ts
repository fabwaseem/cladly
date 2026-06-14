import "server-only";

import { isBillingEnabled } from "@/lib/billing/config";
import { CreditsExhaustedError } from "@/lib/billing/errors";
import type { AiFeatureKey } from "@/lib/billing/plans";
import {
  AI_CREDITS_MONTHLY,
  AI_STUDIO_ROLLOVER_MAX,
  aiCreditsMonthlyForTier,
} from "@/lib/billing/plans";
import { getUserPlanTier } from "@/lib/billing/access";
import type { PlanTier } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

export type AiCreditStatus = {
  allowance: number;
  used: number;
  remaining: number;
  rollover: number;
  periodStart: Date;
  periodEnd: Date;
};

function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function endOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
}

export async function getAiCreditPeriod(userId: string): Promise<{
  periodStart: Date;
  periodEnd: Date;
}> {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["active", "trialing", "past_due"] },
    },
    orderBy: { currentPeriodEnd: "desc" },
    select: { currentPeriodStart: true, currentPeriodEnd: true },
  });

  if (subscription) {
    return {
      periodStart: subscription.currentPeriodStart,
      periodEnd: subscription.currentPeriodEnd,
    };
  }

  const now = new Date();
  return {
    periodStart: startOfUtcMonth(now),
    periodEnd: endOfUtcMonth(now),
  };
}

function computeRollover(
  tier: PlanTier,
  allowance: number,
  rolloverCredits: number,
  creditsUsed: number,
): number {
  if (tier !== "business") {
    return 0;
  }

  const totalAvailable = allowance + rolloverCredits;
  const remaining = Math.max(0, totalAvailable - creditsUsed);
  return Math.min(AI_STUDIO_ROLLOVER_MAX, remaining);
}

async function resetBalanceForNewPeriod(
  userId: string,
  tier: PlanTier,
  periodStart: Date,
  periodEnd: Date,
  previousBalance: {
    creditsUsed: number;
    rolloverCredits: number;
  } | null,
): Promise<void> {
  const baseAllowance = aiCreditsMonthlyForTier(tier);
  const newRollover = previousBalance
    ? computeRollover(
        tier,
        baseAllowance,
        previousBalance.rolloverCredits,
        previousBalance.creditsUsed,
      )
    : 0;

  await prisma.aiCreditBalance.upsert({
    where: { userId },
    create: {
      userId,
      periodStart,
      periodEnd,
      creditsUsed: 0,
      rolloverCredits: newRollover,
    },
    update: {
      periodStart,
      periodEnd,
      creditsUsed: 0,
      rolloverCredits: newRollover,
    },
  });
}

async function syncBalancePeriod(userId: string, tier: PlanTier) {
  const { periodStart, periodEnd } = await getAiCreditPeriod(userId);
  const existing = await prisma.aiCreditBalance.findUnique({
    where: { userId },
  });

  const now = new Date();
  const periodChanged =
    !existing ||
    existing.periodStart.getTime() !== periodStart.getTime() ||
    now >= existing.periodEnd;

  if (periodChanged) {
    await resetBalanceForNewPeriod(
      userId,
      tier,
      periodStart,
      periodEnd,
      existing,
    );
  }

  return prisma.aiCreditBalance.findUniqueOrThrow({
    where: { userId },
  });
}

export async function getAiCreditStatus(userId: string): Promise<AiCreditStatus> {
  if (!isBillingEnabled()) {
    const allowance = AI_CREDITS_MONTHLY.business;
    return {
      allowance,
      used: 0,
      remaining: allowance,
      rollover: 0,
      periodStart: startOfUtcMonth(new Date()),
      periodEnd: endOfUtcMonth(new Date()),
    };
  }

  const tier = await getUserPlanTier(userId);
  const balance = await syncBalancePeriod(userId, tier);
  const baseAllowance = aiCreditsMonthlyForTier(tier);
  const allowance = baseAllowance + balance.rolloverCredits;
  const remaining = Math.max(0, allowance - balance.creditsUsed);

  return {
    allowance,
    used: balance.creditsUsed,
    remaining,
    rollover: balance.rolloverCredits,
    periodStart: balance.periodStart,
    periodEnd: balance.periodEnd,
  };
}

export async function requireAiCredits(
  userId: string,
  cost: number,
): Promise<CreditsExhaustedError | null> {
  if (!isBillingEnabled()) {
    return null;
  }

  const status = await getAiCreditStatus(userId);
  if (status.remaining < cost) {
    return new CreditsExhaustedError({
      remaining: status.remaining,
      allowance: status.allowance,
      periodEnd: status.periodEnd,
    });
  }

  return null;
}

export async function consumeAiCredits(
  userId: string,
  cost: number,
  feature: AiFeatureKey,
): Promise<void> {
  if (!isBillingEnabled()) {
    return;
  }

  const tier = await getUserPlanTier(userId);
  await syncBalancePeriod(userId, tier);

  await prisma.$transaction([
    prisma.aiCreditBalance.update({
      where: { userId },
      data: { creditsUsed: { increment: cost } },
    }),
    prisma.aiCreditEvent.create({
      data: { userId, feature, cost },
    }),
  ]);
}

/** Reset credits when a new billing period starts (invoice.paid). */
export async function resetAiCreditsForUser(userId: string): Promise<void> {
  if (!isBillingEnabled()) {
    return;
  }

  const tier = await getUserPlanTier(userId);
  const { periodStart, periodEnd } = await getAiCreditPeriod(userId);
  const existing = await prisma.aiCreditBalance.findUnique({
    where: { userId },
  });

  if (
    existing &&
    existing.periodStart.getTime() === periodStart.getTime() &&
    existing.periodEnd.getTime() === periodEnd.getTime()
  ) {
    return;
  }

  await resetBalanceForNewPeriod(
    userId,
    tier,
    periodStart,
    periodEnd,
    existing,
  );
}

/** Immediate credit bump on plan upgrade (Launch→Pro, Pro→Studio). */
export async function applyPlanUpgradeCredits(
  userId: string,
  newTier: PlanTier,
): Promise<void> {
  if (!isBillingEnabled()) {
    return;
  }

  const { periodStart, periodEnd } = await getAiCreditPeriod(userId);
  await prisma.aiCreditBalance.upsert({
    where: { userId },
    create: {
      userId,
      periodStart,
      periodEnd,
      creditsUsed: 0,
      rolloverCredits: 0,
    },
    update: {
      periodStart,
      periodEnd,
      creditsUsed: 0,
      rolloverCredits: 0,
    },
  });
}
