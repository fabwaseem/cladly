import "server-only";

import { getPaddle, isPaddleConfigured } from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";

/** Cancels active subscriptions but keeps the Paddle customer for account restoration. */
export async function pauseUserBilling(userId: string) {
  if (!isPaddleConfigured()) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptions: {
        select: { paddleSubscriptionId: true, status: true },
      },
    },
  });

  if (!user) return;

  const paddle = getPaddle();
  const cancellable = new Set(["active", "trialing", "past_due"]);

  for (const sub of user.subscriptions) {
    if (!cancellable.has(sub.status)) continue;

    try {
      await paddle.subscriptions.cancel(sub.paddleSubscriptionId, {
        effectiveFrom: "immediately",
      });
    } catch {
      // Best effort — soft delete should still proceed.
    }
  }
}
