import "server-only";

import { isBillingEnabled } from "@/lib/billing/config";
import { UpgradeRequiredError } from "@/lib/billing/errors";
import type { FeatureKey } from "@/lib/billing/plans";
import {
  cladlyCreditsForTier,
  hasFeature,
  maxAnalyticsDaysForTier,
  maxCustomPresetsForTier,
  maxPublishedPagesForTier,
  maxTotalPagesForTier,
  minimumTierForFeature,
  type BillingInterval,
} from "@/lib/billing/plans";
import { planTierFromString, type PlanTier } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

const ACTIVE_SUBSCRIPTION_STATUSES = [
  "active",
  "trialing",
  "past_due",
] as const;

export async function getUserPlanTier(userId: string): Promise<PlanTier> {
  if (!isBillingEnabled()) {
    return "business";
  }

  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: [...ACTIVE_SUBSCRIPTION_STATUSES] },
    },
    orderBy: { currentPeriodEnd: "desc" },
    select: { plan: true },
  });

  if (subscription) {
    return planTierFromString(subscription.plan) ?? "free";
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true },
  });

  return user ? (planTierFromString(user.plan) ?? "free") : "free";
}

export async function getUserBillingInterval(
  userId: string,
): Promise<BillingInterval> {
  if (!isBillingEnabled()) {
    return "monthly";
  }

  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: [...ACTIVE_SUBSCRIPTION_STATUSES] },
    },
    orderBy: { currentPeriodEnd: "desc" },
    select: { billingCycle: true },
  });

  return subscription?.billingCycle === "yearly" ? "yearly" : "monthly";
}

/** AI credits follow the real plan when billing is on; Launch limits when billing is off. */
export async function getAiCreditTier(userId: string): Promise<PlanTier> {
  if (!isBillingEnabled()) {
    return "free";
  }
  return getUserPlanTier(userId);
}

export function checkFeatureAccess(
  tier: PlanTier,
  feature: FeatureKey,
): boolean {
  if (!isBillingEnabled()) {
    return true;
  }
  return hasFeature(tier, feature);
}

export async function requireFeature(userId: string, feature: FeatureKey) {
  if (!isBillingEnabled()) {
    return null;
  }

  const tier = await getUserPlanTier(userId);
  if (!checkFeatureAccess(tier, feature)) {
    return new UpgradeRequiredError(feature, minimumTierForFeature(feature));
  }
  return null;
}

export async function getBillingLimits(userId: string) {
  const tier = await getUserPlanTier(userId);
  const aiTier = await getAiCreditTier(userId);
  const billingInterval = await getUserBillingInterval(userId);
  return {
    tier,
    maxTotalPages: maxTotalPagesForTier(tier),
    maxPublishedPages: maxPublishedPagesForTier(tier),
    maxCustomPresets: maxCustomPresetsForTier(tier),
    maxAnalyticsDays: maxAnalyticsDaysForTier(tier),
    cladlyCredits: cladlyCreditsForTier(aiTier, billingInterval),
    billingInterval,
  };
}

export async function getMonthlyViewCount(userId: string): Promise<number> {
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  const profiles = await prisma.profile.findMany({
    where: { userId },
    select: { id: true },
  });

  if (profiles.length === 0) return 0;

  return prisma.profileView.count({
    where: {
      profileId: { in: profiles.map((profile) => profile.id) },
      createdAt: { gte: startOfMonth },
    },
  });
}

export async function getProfileOwnerTier(
  profileId: string,
): Promise<PlanTier> {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { userId: true },
  });

  if (!profile) {
    return "free";
  }

  return getUserPlanTier(profile.userId);
}
