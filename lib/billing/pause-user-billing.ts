import "server-only";

import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

/** Cancels active subscriptions but keeps the Stripe customer for account restoration. */
export async function pauseUserBilling(userId: string) {
  if (!isStripeConfigured()) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptions: {
        select: { stripeSubscriptionId: true, status: true },
      },
    },
  });

  if (!user) return;

  const stripe = getStripe();
  const cancellable = new Set(["active", "trialing", "past_due"]);

  for (const sub of user.subscriptions) {
    if (!cancellable.has(sub.status)) continue;

    try {
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
    } catch {
      // Best effort — soft delete should still proceed.
    }
  }
}
