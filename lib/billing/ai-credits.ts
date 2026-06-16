import "server-only";

import type { Prisma } from "@/generated/prisma/client";

import { CreditsExhaustedError } from "@/lib/billing/errors";
import {
  canAffordCredits,
  computeAllowance,
  computeRemaining,
} from "@/lib/billing/ai-credit-math";
import type { AiFeatureKey } from "@/lib/billing/plans";
import {
  AI_STUDIO_ROLLOVER_MAX,
  aiCreditsMonthlyForTier,
} from "@/lib/billing/plans";
import { getAiCreditTier } from "@/lib/billing/access";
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

type CreditBalanceRow = {
  creditsUsed: number;
  rolloverCredits: number;
  periodStart: Date;
  periodEnd: Date;
};

type TransactionClient = Prisma.TransactionClient;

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
  tx: TransactionClient,
  userId: string,
  tier: PlanTier,
  periodStart: Date,
  periodEnd: Date,
  previousBalance: CreditBalanceRow | null,
): Promise<CreditBalanceRow> {
  const baseAllowance = aiCreditsMonthlyForTier(tier);
  const newRollover = previousBalance
    ? computeRollover(
        tier,
        baseAllowance,
        previousBalance.rolloverCredits,
        previousBalance.creditsUsed,
      )
    : 0;

  return tx.aiCreditBalance.upsert({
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
    select: {
      creditsUsed: true,
      rolloverCredits: true,
      periodStart: true,
      periodEnd: true,
    },
  });
}

async function ensureCreditBalanceInTransaction(
  tx: TransactionClient,
  userId: string,
  tier: PlanTier,
): Promise<CreditBalanceRow> {
  const { periodStart, periodEnd } = await getAiCreditPeriod(userId);
  const existing = await tx.aiCreditBalance.findUnique({
    where: { userId },
    select: {
      creditsUsed: true,
      rolloverCredits: true,
      periodStart: true,
      periodEnd: true,
    },
  });

  const now = new Date();
  const periodChanged =
    !existing ||
    existing.periodStart.getTime() !== periodStart.getTime() ||
    now >= existing.periodEnd;

  if (periodChanged) {
    return resetBalanceForNewPeriod(
      tx,
      userId,
      tier,
      periodStart,
      periodEnd,
      existing,
    );
  }

  return existing;
}

async function syncBalancePeriod(userId: string, tier: PlanTier) {
  return prisma.$transaction((tx) =>
    ensureCreditBalanceInTransaction(tx, userId, tier),
  );
}

export async function getAiCreditStatus(userId: string): Promise<AiCreditStatus> {
  const tier = await getAiCreditTier(userId);
  const balance = await syncBalancePeriod(userId, tier);
  const allowance = computeAllowance(tier, balance.rolloverCredits);
  const remaining = computeRemaining(allowance, balance.creditsUsed);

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

export type ReserveAiCreditsResult = {
  eventId: string;
  cost: number;
};

export async function reserveAiCredits(
  userId: string,
  feature: AiFeatureKey,
  cost: number,
): Promise<ReserveAiCreditsResult> {
  const tier = await getAiCreditTier(userId);

  return prisma.$transaction(async (tx) => {
    const balance = await ensureCreditBalanceInTransaction(tx, userId, tier);
    const allowance = computeAllowance(tier, balance.rolloverCredits);

    if (!canAffordCredits(allowance, balance.creditsUsed, cost)) {
      throw new CreditsExhaustedError({
        remaining: computeRemaining(allowance, balance.creditsUsed),
        allowance,
        periodEnd: balance.periodEnd,
      });
    }

    await tx.aiCreditBalance.update({
      where: { userId },
      data: { creditsUsed: { increment: cost } },
    });

    const event = await tx.aiCreditEvent.create({
      data: {
        userId,
        feature,
        cost,
        type: "charge",
      },
    });

    return { eventId: event.id, cost };
  });
}

export async function refundAiCredits(
  userId: string,
  feature: AiFeatureKey,
  cost: number,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const balance = await tx.aiCreditBalance.findUnique({
      where: { userId },
      select: { creditsUsed: true },
    });

    if (!balance) {
      return;
    }

    const nextUsed = Math.max(0, balance.creditsUsed - cost);
    await tx.aiCreditBalance.update({
      where: { userId },
      data: { creditsUsed: nextUsed },
    });

    await tx.aiCreditEvent.create({
      data: {
        userId,
        feature,
        cost,
        type: "refund",
      },
    });
  });
}

/** @deprecated Use reserveAiCredits via runAiChatCompletion */
export async function consumeAiCredits(
  userId: string,
  cost: number,
  feature: AiFeatureKey,
): Promise<void> {
  await reserveAiCredits(userId, feature, cost);
}

/** Reset credits when a new billing period starts (invoice.paid). */
export async function resetAiCreditsForUser(userId: string): Promise<void> {
  const tier = await getAiCreditTier(userId);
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

  await prisma.$transaction(async (tx) => {
    await resetBalanceForNewPeriod(
      tx,
      userId,
      tier,
      periodStart,
      periodEnd,
      existing,
    );

    await tx.aiCreditEvent.create({
      data: {
        userId,
        feature: "period_reset",
        cost: 0,
        type: "period_reset",
      },
    });
  });
}

/** Plan upgrades no longer reset usage — allowance grows with tier only. */
export async function applyPlanUpgradeCredits(
  _userId: string,
  _newTier: PlanTier,
): Promise<void> {
  // Intentionally no-op: creditsUsed is preserved; remaining = newAllowance - creditsUsed.
}

export async function linkCreditEventToUsageLog(
  chargeEventId: string,
  usageLogId: string,
): Promise<void> {
  await prisma.aiCreditEvent.updateMany({
    where: { id: chargeEventId, usageLogId: null },
    data: { usageLogId },
  });
}
