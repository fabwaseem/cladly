import "server-only";

import type { PaidPlanId } from "@/lib/billing/plans";
import {
  billingIntervalFromPriceId,
  getPaddle,
  priceIdForPlan,
} from "@/lib/billing/paddle";
import { syncSubscriptionFromPaddle } from "@/lib/billing/sync-subscription";
import { prisma } from "@/lib/prisma";

export async function changeSubscriptionPlan(userId: string, targetPlan: PaidPlanId) {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["active", "trialing", "past_due"] },
    },
    orderBy: { currentPeriodEnd: "desc" },
  });

  if (!subscription) {
    throw new Error("No active subscription found.");
  }

  const interval = billingIntervalFromPriceId(subscription.paddlePriceId);
  const targetPriceId = priceIdForPlan(targetPlan, interval);
  if (subscription.paddlePriceId === targetPriceId) {
    return { plan: targetPlan, changed: false as const };
  }

  const paddle = getPaddle();
  const currentItem = (await paddle.subscriptions.get(subscription.paddleSubscriptionId))
    .items?.[0];

  if (!currentItem?.price?.id) {
    throw new Error("Subscription has no billable items.");
  }

  const updated = await paddle.subscriptions.update(subscription.paddleSubscriptionId, {
    items: [
      {
        priceId: targetPriceId,
        quantity: 1,
      },
    ],
    prorationBillingMode: "prorated_immediately",
    customData: {
      userId,
      plan: targetPlan,
      interval,
    },
  });

  await syncSubscriptionFromPaddle(updated, userId);

  return { plan: targetPlan, changed: true as const };
}
