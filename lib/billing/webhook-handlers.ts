import "server-only";

import type { EventEntity } from "@paddle/paddle-node-sdk";

import { resetAiCreditsForUser } from "@/lib/billing/ai-credits";
import { getPaddle } from "@/lib/billing/paddle";
import {
  resolveUserIdFromPaddleCustomer,
  resolveUserIdFromSubscription,
  syncSubscriptionFromPaddle,
} from "@/lib/billing/sync-subscription";
import { prisma } from "@/lib/prisma";

export async function isBillingEventProcessed(paddleEventId: string): Promise<boolean> {
  const existing = await prisma.billingEvent.findUnique({
    where: { paddleEventId },
    select: { id: true },
  });
  return Boolean(existing);
}

export async function storeBillingEvent(options: {
  paddleEventId: string;
  type: string;
  payload: unknown;
  userId?: string | null;
  processedAt?: Date | null;
}) {
  await prisma.billingEvent.upsert({
    where: { paddleEventId: options.paddleEventId },
    create: {
      paddleEventId: options.paddleEventId,
      type: options.type,
      payload: options.payload as object,
      userId: options.userId ?? null,
      processedAt: options.processedAt ?? null,
    },
    update: {
      processedAt: options.processedAt ?? undefined,
    },
  });
}

export async function handleTransactionCompleted(
  event: EventEntity,
) {
  const transaction = event.data;
  if (transaction && typeof transaction === "object" && "subscriptionId" in transaction) {
    const subscriptionId = transaction.subscriptionId as string | null | undefined;
    if (!subscriptionId) return;

    const paddle = getPaddle();
    const subscription = await paddle.subscriptions.get(subscriptionId);
    const userId = await resolveUserIdFromSubscription(subscription);
    if (!userId) return;

    const previous = await prisma.subscription.findUnique({
      where: { paddleSubscriptionId: subscriptionId },
      select: { currentPeriodStart: true },
    });

    await syncSubscriptionFromPaddle(subscription, userId);

    const periodStart = subscription.currentBillingPeriod?.startsAt
      ? new Date(subscription.currentBillingPeriod.startsAt)
      : null;
    const isNewPeriod =
      periodStart &&
      (!previous ||
        previous.currentPeriodStart.getTime() !== periodStart.getTime());

    if (isNewPeriod) {
      await resetAiCreditsForUser(userId);
    }
  }
}

export async function handleSubscriptionEvent(event: EventEntity) {
  const subscription = event.data;
  if (!subscription || typeof subscription !== "object" || !("id" in subscription)) {
    return;
  }

  const paddle = getPaddle();
  const fullSubscription = await paddle.subscriptions.get(String(subscription.id));
  const userId = await resolveUserIdFromSubscription(fullSubscription);
  if (!userId) return;

  const previous = await prisma.subscription.findUnique({
    where: { paddleSubscriptionId: fullSubscription.id },
    select: { currentPeriodStart: true },
  });

  await syncSubscriptionFromPaddle(fullSubscription, userId);

  if (event.eventType === "subscription.updated" || event.eventType === "subscription.resumed") {
    const periodStart = fullSubscription.currentBillingPeriod?.startsAt
      ? new Date(fullSubscription.currentBillingPeriod.startsAt)
      : null;
    const isNewPeriod =
      periodStart &&
      (!previous ||
        previous.currentPeriodStart.getTime() !== periodStart.getTime());

    if (isNewPeriod) {
      await resetAiCreditsForUser(userId);
    }
  }
}

export async function handleCustomerUpdated(event: EventEntity) {
  const customer = event.data;
  if (!customer || typeof customer !== "object" || !("id" in customer)) {
    return;
  }

  const customerId = String(customer.id);
  const userId = await resolveUserIdFromPaddleCustomer(customerId);
  if (!userId) return;

  await prisma.user.update({
    where: { id: userId },
    data: { paddleCustomerId: customerId },
  });
}

export async function processPaddleWebhookEvent(event: EventEntity) {
  if (await isBillingEventProcessed(event.eventId)) {
    return { skipped: true as const };
  }

  let userId: string | null = null;

  switch (event.eventType) {
    case "transaction.completed":
      await handleTransactionCompleted(event);
      break;
    case "subscription.created":
    case "subscription.updated":
    case "subscription.canceled":
    case "subscription.paused":
    case "subscription.resumed":
      await handleSubscriptionEvent(event);
      break;
    case "customer.updated":
      await handleCustomerUpdated(event);
      break;
    default:
      break;
  }

  const data = event.data;
  if (data && typeof data === "object") {
    if ("customerId" in data && typeof data.customerId === "string") {
      userId = await resolveUserIdFromPaddleCustomer(data.customerId);
    }
    if (!userId && "id" in data) {
      try {
        const paddle = getPaddle();
        if (event.eventType.startsWith("subscription.")) {
          const sub = await paddle.subscriptions.get(String(data.id));
          userId = await resolveUserIdFromSubscription(sub);
        }
      } catch {
        // Best effort user resolution for audit log.
      }
    }
  }

  await storeBillingEvent({
    paddleEventId: event.eventId,
    type: event.eventType,
    payload: event,
    userId,
    processedAt: new Date(),
  });

  return { skipped: false as const };
}
