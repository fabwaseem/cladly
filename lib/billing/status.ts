import "server-only";

import {
  getBillingLimits,
  getMonthlyViewCount,
  getUserPlanTier,
} from "@/lib/billing/access";
import { isAiEnabled } from "@/lib/ai/config";
import { isBillingEnabled } from "@/lib/billing/config";
import { isStripeConfigured } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

export async function getBillingStatus(userId: string) {
  const tier = await getUserPlanTier(userId);
  const limits = await getBillingLimits(userId);

  const [profileCount, linkCount, monthlyViews, subscription] = await Promise.all([
    prisma.profile.count({ where: { userId } }),
    prisma.block.count({
      where: { profile: { userId } },
    }),
    getMonthlyViewCount(userId),
    prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ["active", "trialing"] },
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
    select: { stripeCustomerId: true },
  });

  return {
    billingEnabled: isBillingEnabled(),
    stripeConfigured: isStripeConfigured(),
    aiEnabled: isAiEnabled(),
    tier,
    limits,
    usage: {
      pages: profileCount,
      links: linkCount,
      monthlyViews,
    },
    subscription: subscription
      ? {
          plan: subscription.plan,
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        }
      : null,
    hasPaymentMethod: Boolean(user?.stripeCustomerId),
  };
}
