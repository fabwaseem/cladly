import "server-only";

import type Stripe from "stripe";

import { TIER_RANK, planTierFromString, type PlanTier } from "@/lib/billing/tiers";
import { applyPlanUpgradeCredits } from "@/lib/billing/ai-credits";
import { enforcePlanLimitsOnTierChange } from "@/lib/billing/plan-limits-enforcement";
import { planFromPriceId, getStripe } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

type DbSubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete";

function mapSubscriptionStatus(status: Stripe.Subscription.Status): DbSubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
    case "unpaid":
    case "paused":
      return "canceled";
    default:
      return "incomplete";
  }
}

function shouldRevokePlanAccess(subscription: Stripe.Subscription): boolean {
  return (
    subscription.status === "canceled" ||
    subscription.status === "unpaid" ||
    subscription.status === "paused"
  );
}

/** Stripe sets this on portal cancel-at-period-end; fall back to cancel_at === period end. */
export function subscriptionCancelAtPeriodEnd(
  subscription: Stripe.Subscription,
): boolean {
  if (subscription.cancel_at_period_end) {
    return true;
  }

  const firstItem = subscription.items.data[0];
  const periodEnd =
    firstItem?.current_period_end ??
    ("current_period_end" in subscription
      ? Number(subscription.current_period_end)
      : null);

  return (
    subscription.status === "active" &&
    subscription.cancel_at != null &&
    periodEnd != null &&
    subscription.cancel_at === periodEnd
  );
}

function planFromPriceIdLocal(priceId: string): PlanTier | null {
  return planFromPriceId(priceId);
}

export async function syncSubscriptionFromStripe(
  subscription: Stripe.Subscription,
  userId: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true },
  });

  // Stale Stripe webhooks can arrive after account deletion (metadata still has userId).
  if (!user) {
    return;
  }

  const priceId = subscription.items.data[0]?.price.id;
  if (!priceId) {
    return;
  }

  const plan = planFromPriceIdLocal(priceId);
  if (!plan) {
    return;
  }

  const previous = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
    select: { plan: true, currentPeriodStart: true },
  });

  const previousTier = user.plan as PlanTier;

  const status = mapSubscriptionStatus(subscription.status);
  const firstItem = subscription.items.data[0];
  const periodStart =
    firstItem?.current_period_start ??
    ("current_period_start" in subscription
      ? Number(subscription.current_period_start)
      : subscription.start_date);
  const periodEnd =
    firstItem?.current_period_end ??
    ("current_period_end" in subscription
      ? Number(subscription.current_period_end)
      : periodStart + 30 * 24 * 60 * 60);
  const currentPeriodStart = new Date(periodStart * 1000);
  const currentPeriodEnd = new Date(periodEnd * 1000);

  await prisma.subscription.upsert({
    where: { stripeSubscriptionId: subscription.id },
    create: {
      userId,
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      plan,
      status,
      currentPeriodStart,
      currentPeriodEnd,
      cancelAtPeriodEnd: subscriptionCancelAtPeriodEnd(subscription),
    },
    update: {
      stripePriceId: priceId,
      plan,
      status,
      currentPeriodStart,
      currentPeriodEnd,
      cancelAtPeriodEnd: subscriptionCancelAtPeriodEnd(subscription),
    },
  });

  if (status === "active" || status === "trialing") {
    await prisma.user.update({
      where: { id: userId },
      data: { plan },
    });

    if (previousTier !== plan) {
      await enforcePlanLimitsOnTierChange(userId, previousTier, plan);
    }

    if (
      previous &&
      previous.plan !== plan &&
      TIER_RANK[plan] > TIER_RANK[previous.plan as PlanTier]
    ) {
      await applyPlanUpgradeCredits(userId, plan);
    }
  } else if (shouldRevokePlanAccess(subscription)) {
    const active = await prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ["active", "trialing"] },
        stripeSubscriptionId: { not: subscription.id },
      },
    });

    if (!active) {
      await prisma.user.update({
        where: { id: userId },
        data: { plan: "free" },
      });

      if (previousTier !== "free") {
        await enforcePlanLimitsOnTierChange(userId, previousTier, "free");
      }
    }
  }
}

export async function resolveUserIdFromStripeCustomer(
  customerId: string,
): Promise<string | null> {
  const user = await prisma.user.findFirst({
    where: { stripeCustomerId: customerId },
    select: { id: true },
  });
  return user?.id ?? null;
}

export function planTierFromStripeMetadata(
  metadata: Record<string, string> | null | undefined,
): PlanTier | null {
  return planTierFromString(metadata?.plan);
}

/** Pull subscription state from Stripe (portal changes, missed webhooks). */
export async function syncSubscriptionsForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  if (!user?.stripeCustomerId) {
    return { synced: 0 };
  }

  const stripe = getStripe();
  const subscriptions = await stripe.subscriptions.list({
    customer: user.stripeCustomerId,
    status: "all",
    limit: 20,
  });

  for (const subscription of subscriptions.data) {
    await syncSubscriptionFromStripe(subscription, userId);
  }

  return { synced: subscriptions.data.length };
}
