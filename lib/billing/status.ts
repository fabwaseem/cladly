import "server-only";

import {
  getBillingLimits,
  getMonthlyViewCount,
  getUserPlanTier,
} from "@/lib/billing/access";
import { getAiCreditStatus } from "@/lib/billing/ai-credits";
import { isAiEnabled } from "@/lib/ai/config";
import { isBillingEnabled } from "@/lib/billing/config";
import { isPaddleConfigured, isYearlyBillingAvailable, getTrialPeriodDays } from "@/lib/billing/paddle";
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

  const priorSubscriptions = await prisma.subscription.count({
    where: { userId },
  });

  const trialDays = getTrialPeriodDays() ?? 0;

  return {
    billingEnabled: isBillingEnabled(),
    paddleConfigured: isPaddleConfigured(),
    yearlyBillingAvailable: isYearlyBillingAvailable(),
    aiEnabled: isAiEnabled(),
    trialDays,
    trialEligible: priorSubscriptions === 0 && trialDays > 0,
    tier,
    limits,
    usage: {
      pages: profileCount,
      links: linkCount,
      monthlyViews,
      aiCreditsUsed: aiCredits.used,
      aiCreditsRemaining: aiCredits.remaining,
      aiCreditsAllowance: aiCredits.allowance,
      aiCreditsPeriodEnd: aiCredits.periodEnd.toISOString(),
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
