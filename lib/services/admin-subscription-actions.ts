import "server-only";

import type { PlanTier } from "@/lib/billing/tiers";
import type { PaidPlanId } from "@/lib/billing/plans";
import { enforcePlanLimitsOnTierChange } from "@/lib/billing/plan-limits-enforcement";
import { reactivateSubscription } from "@/lib/billing/reactivate-subscription";
import { refundStripePayment } from "@/lib/billing/stripe-admin";
import { changeSubscriptionPlan } from "@/lib/billing/subscription-upgrade";
import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";
import {
  syncSubscriptionFromStripe,
  syncSubscriptionsForUser,
} from "@/lib/billing/sync-subscription";
import { planTierFromString } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

type ActionPayload = {
  plan?: PaidPlanId | "free";
  compPlan?: PlanTier;
  immediate?: boolean;
  trialDays?: number;
  paymentIntentId?: string;
  chargeId?: string;
  refundAmount?: number;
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
      stripeSubscriptionId: true,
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
        return cancelSubscription(subscription.userId, subscription.stripeSubscriptionId, {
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
        await cancelSubscription(subscription.userId, active.stripeSubscriptionId, {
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
        subscription.stripeSubscriptionId,
        { immediate: payload.immediate ?? false },
      );

    case "reactivate":
      return reactivateSubscription(subscription.userId);

    case "extend_trial": {
      if (!payload.trialDays || payload.trialDays < 1) {
        throw new Error("Trial days must be at least 1.");
      }
      if (!isStripeConfigured()) {
        throw new Error("Stripe is not configured.");
      }
      const stripe = getStripe();
      const trialEnd = Math.floor(
        (Date.now() + payload.trialDays * 86_400_000) / 1000,
      );
      const updated = await stripe.subscriptions.update(
        subscription.stripeSubscriptionId,
        { trial_end: trialEnd },
      );
      await syncSubscriptionFromStripe(updated, subscription.userId);
      return { trialEnd: new Date(trialEnd * 1000).toISOString() };
    }

    case "sync":
      await syncSubscriptionsForUser(subscription.userId);
      return { synced: true };

    case "refund": {
      if (!payload.paymentIntentId && !payload.chargeId) {
        throw new Error("Payment intent or charge ID is required.");
      }
      const refund = await refundStripePayment({
        paymentIntentId: payload.paymentIntentId,
        chargeId: payload.chargeId,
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
  stripeSubscriptionId: string,
  options: { immediate: boolean },
) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured.");
  }

  const stripe = getStripe();

  if (options.immediate) {
    const updated = await stripe.subscriptions.cancel(stripeSubscriptionId);
    await syncSubscriptionFromStripe(updated, userId);
    await prisma.user.update({
      where: { id: userId },
      data: { plan: "free" },
    });
    return { canceled: true, immediate: true };
  }

  const updated = await stripe.subscriptions.update(stripeSubscriptionId, {
    cancel_at_period_end: true,
  });
  await syncSubscriptionFromStripe(updated, userId);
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

  if (active && isStripeConfigured()) {
    await cancelSubscription(userId, active.stripeSubscriptionId, {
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
