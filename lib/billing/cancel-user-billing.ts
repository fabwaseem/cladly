import "server-only";

import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

export async function cancelUserStripeBilling(userId: string) {
  if (!isStripeConfigured()) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      stripeCustomerId: true,
      subscriptions: {
        select: { stripeSubscriptionId: true, status: true },
      },
    },
  });

  if (!user?.stripeCustomerId) return;

  const stripe = getStripe();
  const cancellable = new Set(["active", "trialing", "past_due"]);

  for (const sub of user.subscriptions) {
    if (!cancellable.has(sub.status)) continue;

    try {
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
    } catch {
      // Best effort — account deletion should still proceed.
    }
  }

  try {
    await stripe.customers.del(user.stripeCustomerId);
  } catch {
    // Customer may already be deleted.
  }
}
