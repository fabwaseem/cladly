import "server-only";

import type { PlanTier } from "@/lib/billing/tiers";
import type { PaidPlanId } from "@/lib/billing/plans";
import { enforcePlanLimitsOnTierChange } from "@/lib/billing/plan-limits-enforcement";
import { reactivateSubscription } from "@/lib/billing/reactivate-subscription";
import { refundPaddleTransaction } from "@/lib/billing/paddle-admin";
import { changeSubscriptionPlan } from "@/lib/billing/subscription-upgrade";
import { getPaddle, isPaddleConfigured } from "@/lib/billing/paddle";
import {
  syncSubscriptionFromPaddle,
  syncSubscriptionsForUser,
} from "@/lib/billing/sync-subscription";
import { planTierFromString } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

type ActionPayload = {
  plan?: PaidPlanId | "free";
  compPlan?: PlanTier;
  immediate?: boolean;
  trialDays?: number;
  transactionId?: string;
  refundAmount?: string;
};

export async function executeAdminSubscriptionAction(
  subscriptionId: string,
  action: string,
  payload: ActionPayload = {},
) {
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    select: {
      id: true,
      userId: true,
      paddleSubscriptionId: true,
      status: true,
    },
  });

  if (!subscription) {
    throw new Error("Subscription not found.");
  }

  switch (action) {
    case "change_plan": {
      if (!payload.plan) throw new Error("Plan is required.");
      if (payload.plan === "free") {
        return cancelSubscription(subscription.userId, subscription.paddleSubscriptionId, {
          immediate: true,
        });
      }
      return changeSubscriptionPlan(subscription.userId, payload.plan);
    }

    case "grant_comp": {
      if (!payload.compPlan) throw new Error("Plan is required.");
      const tier = planTierFromString(payload.compPlan);
      if (!tier) throw new Error("Invalid plan.");

      const active = await prisma.subscription.findFirst({
        where: {
          userId: subscription.userId,
          status: { in: ["active", "trialing", "past_due"] },
        },
      });

      if (active) {
        await cancelSubscription(subscription.userId, active.paddleSubscriptionId, {
          immediate: true,
        });
      }

      const existingUser = await prisma.user.findUnique({
        where: { id: subscription.userId },
        select: { plan: true },
      });
      const previousTier = existingUser?.plan ?? "free";

      await prisma.user.update({
        where: { id: subscription.userId },
        data: { plan: tier },
      });
      await enforcePlanLimitsOnTierChange(subscription.userId, previousTier, tier);
      return { plan: tier, comped: true };
    }

    case "cancel":
      return cancelSubscription(
        subscription.userId,
        subscription.paddleSubscriptionId,
        { immediate: payload.immediate ?? false },
      );

    case "reactivate":
      return reactivateSubscription(subscription.userId);

    case "extend_trial": {
      if (!payload.trialDays || payload.trialDays < 1) {
        throw new Error("Trial days must be at least 1.");
      }
      if (!isPaddleConfigured()) {
        throw new Error("Paddle is not configured.");
      }
      const paddle = getPaddle();
      const trialEnd = new Date(Date.now() + payload.trialDays * 86_400_000).toISOString();
      const updated = await paddle.subscriptions.update(
        subscription.paddleSubscriptionId,
        { nextBilledAt: trialEnd },
      );
      await syncSubscriptionFromPaddle(updated, subscription.userId);
      return { trialEnd };
    }

    case "sync":
      await syncSubscriptionsForUser(subscription.userId);
      return { synced: true };

    case "refund": {
      if (!payload.transactionId) {
        throw new Error("Transaction ID is required.");
      }
      const refund = await refundPaddleTransaction({
        transactionId: payload.transactionId,
        amount: payload.refundAmount,
      });
      return { refundId: refund.id, status: refund.status };
    }

    default:
      throw new Error("Unknown action.");
  }
}

async function cancelSubscription(
  userId: string,
  paddleSubscriptionId: string,
  options: { immediate: boolean },
) {
  if (!isPaddleConfigured()) {
    throw new Error("Paddle is not configured.");
  }

  const paddle = getPaddle();

  if (options.immediate) {
    const updated = await paddle.subscriptions.cancel(paddleSubscriptionId, {
      effectiveFrom: "immediately",
    });
    await syncSubscriptionFromPaddle(updated, userId);
    await prisma.user.update({
      where: { id: userId },
      data: { plan: "free" },
    });
    return { canceled: true, immediate: true };
  }

  const updated = await paddle.subscriptions.cancel(paddleSubscriptionId, {
    effectiveFrom: "next_billing_period",
  });
  await syncSubscriptionFromPaddle(updated, userId);
  return { canceled: true, immediate: false };
}

export async function grantCompPlanToUser(userId: string, plan: PlanTier) {
  const tier = planTierFromString(plan);
  if (!tier || tier === "free") {
    throw new Error("Comp plan must be pro or business.");
  }

  const active = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["active", "trialing", "past_due"] },
    },
  });

  if (active && isPaddleConfigured()) {
    await cancelSubscription(userId, active.paddleSubscriptionId, {
      immediate: true,
    });
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true },
  });
  const previousTier = existingUser?.plan ?? "free";

  await prisma.user.update({
    where: { id: userId },
    data: { plan: tier },
  });
  await enforcePlanLimitsOnTierChange(userId, previousTier, tier);
  return { plan: tier };
}
