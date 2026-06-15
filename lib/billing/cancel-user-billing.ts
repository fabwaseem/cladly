import "server-only";

import { getPaddle, isPaddleConfigured } from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";

/** Cancels subscriptions and removes Paddle customer linkage on hard delete. */
export async function cancelUserPaddleBilling(userId: string) {
  if (!isPaddleConfigured()) return;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      paddleCustomerId: true,
      subscriptions: {
        select: { paddleSubscriptionId: true, status: true },
      },
    },
  });

  if (!user) return;

  const paddle = getPaddle();
  const cancellable = new Set(["active", "trialing", "past_due", "paused"]);

  for (const sub of user.subscriptions) {
    if (!cancellable.has(sub.status)) continue;

    try {
      await paddle.subscriptions.cancel(sub.paddleSubscriptionId, {
        effectiveFrom: "immediately",
      });
    } catch {
      // Best effort.
    }
  }

  if (user.paddleCustomerId) {
    await prisma.user.update({
      where: { id: userId },
      data: { paddleCustomerId: null },
    });
  }
}
