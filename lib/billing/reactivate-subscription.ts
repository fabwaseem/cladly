import "server-only";

import { getStripe } from "@/lib/billing/stripe";
import { syncSubscriptionFromStripe } from "@/lib/billing/sync-subscription";
import { prisma } from "@/lib/prisma";

export async function reactivateSubscription(userId: string) {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["active", "trialing", "past_due"] },
      cancelAtPeriodEnd: true,
    },
    orderBy: { currentPeriodEnd: "desc" },
  });

  if (!subscription) {
    throw new Error("No subscription scheduled for cancellation.");
  }

  const stripe = getStripe();
  const updated = await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
    cancel_at_period_end: false,
  });

  await syncSubscriptionFromStripe(updated, userId);

  return { reactivated: true as const };
}
