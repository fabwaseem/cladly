import "server-only";

import type { Subscription as PaddleSubscription } from "@paddle/paddle-node-sdk";

import { TIER_RANK, planTierFromString, type PlanTier } from "@/lib/billing/tiers";
import { applyPlanUpgradeCredits } from "@/lib/billing/ai-credits";
import { enforcePlanLimitsOnTierChange } from "@/lib/billing/plan-limits-enforcement";
import {
  billingIntervalFromPriceId,
  getPaddle,
  planFromPriceId,
} from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";
import type { BillingCycle, SubscriptionStatus } from "@/generated/prisma/client";

type DbSubscriptionStatus = SubscriptionStatus;

function mapSubscriptionStatus(status: PaddleSubscription["status"]): DbSubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
      return "canceled";
    case "paused":
      return "paused";
    default:
      return "incomplete";
  }
}

function shouldRevokePlanAccess(subscription: PaddleSubscription): boolean {
  return (
    subscription.status === "canceled" ||
    subscription.status === "paused"
  );
}

export function subscriptionCancelAtPeriodEnd(
  subscription: PaddleSubscription,
): boolean {
  if (subscription.scheduledChange?.action === "cancel") {
    return true;
  }
  return false;
}

function billingCycleFromPriceId(priceId: string): BillingCycle {
  return billingIntervalFromPriceId(priceId) === "yearly" ? "yearly" : "monthly";
}

function parsePaddleDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function subscriptionPriceId(subscription: PaddleSubscription): string | null {
  return subscription.items?.[0]?.price?.id ?? null;
}

function subscriptionCustomerId(subscription: PaddleSubscription): string | null {
  const customerId = subscription.customerId;
  return customerId ?? null;
}

export async function syncSubscriptionFromPaddle(
  subscription: PaddleSubscription,
  userId: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, paddleCustomerId: true },
  });

  if (!user) {
    return;
  }

  const priceId = subscriptionPriceId(subscription);
  if (!priceId) {
    return;
  }

  const plan = planFromPriceId(priceId);
  if (!plan) {
    return;
  }

  const customerId = subscriptionCustomerId(subscription);
  if (customerId && customerId !== user.paddleCustomerId) {
    await prisma.user.update({
      where: { id: userId },
      data: { paddleCustomerId: customerId },
    });
  }

  const previous = await prisma.subscription.findUnique({
    where: { paddleSubscriptionId: subscription.id },
    select: { plan: true, currentPeriodStart: true },
  });

  const previousTier = user.plan as PlanTier;
  const status = mapSubscriptionStatus(subscription.status);
  const currentPeriodStart =
    parsePaddleDate(subscription.currentBillingPeriod?.startsAt) ?? new Date();
  const currentPeriodEnd =
    parsePaddleDate(subscription.currentBillingPeriod?.endsAt) ??
    new Date(currentPeriodStart.getTime() + 30 * 24 * 60 * 60 * 1000);
  const trialEndsAt =
    subscription.status === "trialing"
      ? parsePaddleDate(subscription.currentBillingPeriod?.endsAt ?? subscription.nextBilledAt)
      : null;

  await prisma.subscription.upsert({
    where: { paddleSubscriptionId: subscription.id },
    create: {
      userId,
      paddleCustomerId: customerId ?? user.paddleCustomerId ?? "",
      paddleSubscriptionId: subscription.id,
      paddlePriceId: priceId,
      plan,
      status,
      billingCycle: billingCycleFromPriceId(priceId),
      currentPeriodStart,
      currentPeriodEnd,
      cancelAtPeriodEnd: subscriptionCancelAtPeriodEnd(subscription),
      trialEndsAt,
    },
    update: {
      paddleCustomerId: customerId ?? undefined,
      paddlePriceId: priceId,
      plan,
      status,
      billingCycle: billingCycleFromPriceId(priceId),
      currentPeriodStart,
      currentPeriodEnd,
      cancelAtPeriodEnd: subscriptionCancelAtPeriodEnd(subscription),
      trialEndsAt,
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
        paddleSubscriptionId: { not: subscription.id },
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

export async function resolveUserIdFromPaddleCustomer(
  customerId: string,
): Promise<string | null> {
  const user = await prisma.user.findFirst({
    where: { paddleCustomerId: customerId },
    select: { id: true },
  });
  return user?.id ?? null;
}

export function planTierFromPaddleCustomData(
  customData: Record<string, unknown> | null | undefined,
): PlanTier | null {
  const plan = customData?.plan;
  return typeof plan === "string" ? planTierFromString(plan) : null;
}

export async function resolveUserIdFromSubscription(
  subscription: PaddleSubscription,
): Promise<string | null> {
  const customUserId = subscription.customData?.userId;
  if (typeof customUserId === "string") {
    return customUserId;
  }

  const customerId = subscriptionCustomerId(subscription);
  if (customerId) {
    return resolveUserIdFromPaddleCustomer(customerId);
  }

  return null;
}

/** Pull subscription state from Paddle (portal changes, missed webhooks). */
export async function syncSubscriptionsForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { paddleCustomerId: true },
  });

  if (!user?.paddleCustomerId) {
    return { synced: 0 };
  }

  const paddle = getPaddle();
  const subscriptionCollection = paddle.subscriptions.list({
    customerId: [user.paddleCustomerId],
    status: ["active", "trialing", "past_due", "paused", "canceled"],
  });

  let count = 0;
  for await (const subscription of subscriptionCollection) {
    await syncSubscriptionFromPaddle(subscription, userId);
    count += 1;
  }

  return { synced: count };
}
