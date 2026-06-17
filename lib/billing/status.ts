import "server-only";

import {
  getBillingLimits,
  getMonthlyViewCount,
  getUserPlanTier,
} from "@/lib/billing/access";
import { getAiCreditStatus } from "@/lib/billing/ai-credits";
import { isAiEnabled } from "@/lib/ai/config";
import { isBillingEnabled } from "@/lib/billing/config";
import { isCreditPackConfigured } from "@/lib/billing/credit-pack";
import { getCreditPackConfig } from "@/lib/billing/credit-pack-config";
import { isPaddleConfigured, isYearlyBillingAvailable } from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";

export async function getBillingStatus(userId: string) {
  const tier = await getUserPlanTier(userId);
  const limits = await getBillingLimits(userId);

  const [profileCount, linkCount, monthlyViews, aiCredits, subscription] =
    await Promise.all([
      prisma.profile.count({ where: { userId } }),
      prisma.block.count({
        where: { profile: { userId } },
      }),
      getMonthlyViewCount(userId),
      getAiCreditStatus(userId),
      prisma.subscription.findFirst({
        where: {
          userId,
          status: { in: ["active", "trialing", "past_due"] },
        },
        orderBy: { currentPeriodEnd: "desc" },
        select: {
          plan: true,
          status: true,
          currentPeriodEnd: true,
          cancelAtPeriodEnd: true,
        },
      }),
    ]);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { paddleCustomerId: true },
  });

  return {
    billingEnabled: isBillingEnabled(),
    paddleConfigured: isPaddleConfigured(),
    creditPackAvailable: isCreditPackConfigured(),
    creditPack: getCreditPackConfig(),
    yearlyBillingAvailable: isYearlyBillingAvailable(),
    aiEnabled: isAiEnabled(),
    tier,
    limits,
    usage: {
      pages: profileCount,
      links: linkCount,
      monthlyViews,
      aiCreditsUsed: aiCredits.used,
      aiCreditsRemaining: aiCredits.remaining,
      aiCreditsAllowance: aiCredits.allowance,
      aiCreditsPurchased: aiCredits.purchased,
      aiCreditsTierAllowance: aiCredits.tierAllowance,
    },
    subscription: subscription
      ? {
          plan: subscription.plan,
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        }
      : null,
    hasPaymentMethod: Boolean(user?.paddleCustomerId),
  };
}
