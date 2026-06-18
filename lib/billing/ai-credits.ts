import "server-only";

import type { Prisma } from "@/generated/prisma/client";

import { CreditsExhaustedError } from "@/lib/billing/errors";
import {
  canAffordCredits,
  computeAllowance,
  computeRemaining,
} from "@/lib/billing/ai-credit-math";
import type { AiFeatureKey } from "@/lib/billing/plans";
import { getAiCreditTier, getUserBillingInterval } from "@/lib/billing/access";
import type { PlanTier } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

export type AiCreditStatus = {
  allowance: number;
  used: number;
  remaining: number;
  purchased: number;
  tierAllowance: number;
};

type CreditBalanceRow = {
  creditsUsed: number;
  purchasedCredits: number;
};

type TransactionClient = Prisma.TransactionClient;

async function ensureCreditBalanceInTransaction(
  tx: TransactionClient,
  userId: string,
): Promise<CreditBalanceRow> {
  return tx.aiCreditBalance.upsert({
    where: { userId },
    create: {
      userId,
      creditsUsed: 0,
      purchasedCredits: 0,
    },
    update: {},
    select: {
      creditsUsed: true,
      purchasedCredits: true,
    },
  });
}

async function syncBalance(userId: string): Promise<CreditBalanceRow> {
  return prisma.$transaction((tx) =>
    ensureCreditBalanceInTransaction(tx, userId),
  );
}

export async function getAiCreditStatus(userId: string): Promise<AiCreditStatus> {
  const [tier, interval] = await Promise.all([
    getAiCreditTier(userId),
    getUserBillingInterval(userId),
  ]);
  const balance = await syncBalance(userId);
  const allowance = computeAllowance(tier, balance.purchasedCredits, interval);
  const remaining = computeRemaining(allowance, balance.creditsUsed);

  return {
    allowance,
    used: balance.creditsUsed,
    remaining,
    purchased: balance.purchasedCredits,
    tierAllowance: allowance - balance.purchasedCredits,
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
    const balance = await ensureCreditBalanceInTransaction(tx, userId);
    const interval = await getUserBillingInterval(userId);
    const allowance = computeAllowance(
      tier,
      balance.purchasedCredits,
      interval,
    );

    if (!canAffordCredits(allowance, balance.creditsUsed, cost)) {
      throw new CreditsExhaustedError({
        remaining: computeRemaining(allowance, balance.creditsUsed),
        allowance,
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

export async function addPurchasedCredits(
  userId: string,
  amount: number,
  feature = "credit_pack",
): Promise<void> {
  if (amount <= 0) return;

  await prisma.$transaction(async (tx) => {
    await ensureCreditBalanceInTransaction(tx, userId);

    await tx.aiCreditBalance.update({
      where: { userId },
      data: { purchasedCredits: { increment: amount } },
    });

    await tx.aiCreditEvent.create({
      data: {
        userId,
        feature,
        cost: amount,
        type: "top_up",
      },
    });
  });
}

export async function adjustAdminAiCredits(
  userId: string,
  delta: number,
): Promise<AiCreditStatus> {
  if (!Number.isFinite(delta) || delta === 0) {
    return getAiCreditStatus(userId);
  }

  if (delta > 0) {
    await addPurchasedCredits(userId, delta, "admin_grant");
    return getAiCreditStatus(userId);
  }

  const remove = Math.abs(Math.trunc(delta));

  await prisma.$transaction(async (tx) => {
    const balance = await ensureCreditBalanceInTransaction(tx, userId);
    const tier = await getAiCreditTier(userId);
    const interval = await getUserBillingInterval(userId);
    const allowance = computeAllowance(
      tier,
      balance.purchasedCredits,
      interval,
    );
    const remaining = computeRemaining(allowance, balance.creditsUsed);

    if (remove > remaining) {
      throw new Error(
        `Cannot remove ${remove} credits. User only has ${remaining} remaining.`,
      );
    }

    const purchasedReduction = Math.min(remove, balance.purchasedCredits);
    const usedIncrease = remove - purchasedReduction;

    await tx.aiCreditBalance.update({
      where: { userId },
      data: {
        purchasedCredits: balance.purchasedCredits - purchasedReduction,
        creditsUsed: balance.creditsUsed + usedIncrease,
      },
    });

    await tx.aiCreditEvent.create({
      data: {
        userId,
        feature: "admin_revoke",
        cost: remove,
        type: "charge",
      },
    });
  });

  return getAiCreditStatus(userId);
}

/** @deprecated Use reserveAiCredits via runAiChatCompletion */
export async function consumeAiCredits(
  userId: string,
  cost: number,
  feature: AiFeatureKey,
): Promise<void> {
  await reserveAiCredits(userId, feature, cost);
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
