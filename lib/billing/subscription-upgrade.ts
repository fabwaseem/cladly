import "server-only";

import type { PaidPlanId } from "@/lib/billing/plans";
import {
  billingIntervalFromPriceId,
  getStripe,
  priceIdForPlan,
} from "@/lib/billing/stripe";
import { syncSubscriptionFromStripe } from "@/lib/billing/sync-subscription";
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

  const interval = billingIntervalFromPriceId(subscription.stripePriceId);
  const targetPriceId = priceIdForPlan(targetPlan, interval);
  if (subscription.stripePriceId === targetPriceId) {
    return { plan: targetPlan, changed: false as const };
  }

  const stripe = getStripe();
  const stripeSubscription = await stripe.subscriptions.retrieve(
    subscription.stripeSubscriptionId,
  );
  const subscriptionItemId = stripeSubscription.items.data[0]?.id;

  if (!subscriptionItemId) {
    throw new Error("Subscription has no billable items.");
  }

  const updated = await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
    items: [{ id: subscriptionItemId, price: targetPriceId }],
    proration_behavior: "create_prorations",
    metadata: {
      ...stripeSubscription.metadata,
      userId,
      plan: targetPlan,
      interval,
    },
  });

  await syncSubscriptionFromStripe(updated, userId);

  return { plan: targetPlan, changed: true as const };
}
