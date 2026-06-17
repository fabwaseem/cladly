import "server-only";

import type { EventEntity } from "@paddle/paddle-node-sdk";

import { addPurchasedCredits } from "@/lib/billing/ai-credits";
import { CREDIT_PACK_SIZE } from "@/lib/billing/plans";
import { transactionIncludesCreditPack } from "@/lib/billing/credit-pack";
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

async function handleCreditPackPurchase(
  transaction: Record<string, unknown>,
): Promise<string | null> {
  const customerId =
    typeof transaction.customerId === "string" ? transaction.customerId : null;
  if (!customerId) return null;

  const userId = await resolveUserIdFromPaddleCustomer(customerId);
  if (!userId) return null;

  if (!transactionIncludesCreditPack(transaction)) return null;

  await addPurchasedCredits(userId, CREDIT_PACK_SIZE);
  return userId;
}

export async function handleTransactionCompleted(event: EventEntity) {
  const transaction = event.data;
  if (!transaction || typeof transaction !== "object") return;

  const tx = transaction as unknown as Record<string, unknown>;
  const subscriptionId = tx.subscriptionId as string | null | undefined;

  if (!subscriptionId) {
    await handleCreditPackPurchase(tx);
    return;
  }

  const paddle = getPaddle();
  const subscription = await paddle.subscriptions.get(subscriptionId);
  const userId = await resolveUserIdFromSubscription(subscription);
  if (!userId) return;

  await syncSubscriptionFromPaddle(subscription, userId);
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

  await syncSubscriptionFromPaddle(fullSubscription, userId);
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
      userId = await handleTransactionCompletedWithUser(event);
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

  if (!userId) {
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

async function handleTransactionCompletedWithUser(
  event: EventEntity,
): Promise<string | null> {
  const transaction = event.data;
  if (!transaction || typeof transaction !== "object") return null;

  const tx = transaction as unknown as Record<string, unknown>;
  const subscriptionId = tx.subscriptionId as string | null | undefined;

  if (!subscriptionId) {
    return handleCreditPackPurchase(tx);
  }

  await handleTransactionCompleted(event);

  const paddle = getPaddle();
  const subscription = await paddle.subscriptions.get(subscriptionId);
  return resolveUserIdFromSubscription(subscription);
}
