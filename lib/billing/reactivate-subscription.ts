import "server-only";

import { getPaddle } from "@/lib/billing/paddle";
import { syncSubscriptionFromPaddle } from "@/lib/billing/sync-subscription";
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

  const paddle = getPaddle();
  const updated = await paddle.subscriptions.update(subscription.paddleSubscriptionId, {
    scheduledChange: null,
  });

  await syncSubscriptionFromPaddle(updated, userId);

  return { reactivated: true as const };
}
