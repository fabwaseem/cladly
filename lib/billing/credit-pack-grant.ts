import "server-only";

import { addPurchasedCredits } from "@/lib/billing/ai-credits";
import { creditPackQuantity } from "@/lib/billing/credit-pack-config";
import { transactionIncludesCreditPack } from "@/lib/billing/credit-pack";
import { getPaddle } from "@/lib/billing/paddle";
import {
  isBillingEventProcessed,
  storeBillingEvent,
} from "@/lib/billing/billing-events";
import { prisma } from "@/lib/prisma";

export function creditPackTransactionKey(transactionId: string): string {
  return `credit_pack_txn:${transactionId}`;
}

function transactionIdFromRecord(
  record: Record<string, unknown>,
): string | null {
  const id = record.id;
  return typeof id === "string" && id.startsWith("txn_") ? id : null;
}

export async function grantCreditPackForTransaction(
  userId: string,
  transactionId: string,
  source: "webhook" | "client_confirm",
): Promise<{ granted: boolean }> {
  const idempotencyKey = creditPackTransactionKey(transactionId);
  if (await isBillingEventProcessed(idempotencyKey)) {
    return { granted: false };
  }

  const paddle = getPaddle();
  const transaction = await paddle.transactions.get(transactionId);
  const tx = transaction as unknown as Record<string, unknown>;

  if (transaction.status !== "completed") {
    throw new Error("Transaction is not completed yet.");
  }

  if (!transactionIncludesCreditPack(tx)) {
    throw new Error("Transaction is not a Cladly credit pack purchase.");
  }

  const customerId =
    typeof transaction.customerId === "string" ? transaction.customerId : null;
  if (customerId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { paddleCustomerId: true },
    });
    if (user?.paddleCustomerId && user.paddleCustomerId !== customerId) {
      throw new Error("Transaction does not belong to this account.");
    }
  }

  await addPurchasedCredits(userId, creditPackQuantity());
  await storeBillingEvent({
    paddleEventId: idempotencyKey,
    type: "credit_pack.granted",
    userId,
    processedAt: new Date(),
    payload: { transactionId, source },
  });

  return { granted: true };
}

export async function grantCreditPackFromWebhookTransaction(
  userId: string,
  transaction: Record<string, unknown>,
): Promise<boolean> {
  if (!transactionIncludesCreditPack(transaction)) return false;

  const transactionId = transactionIdFromRecord(transaction);
  if (!transactionId) return false;

  const result = await grantCreditPackForTransaction(
    userId,
    transactionId,
    "webhook",
  );
  return result.granted;
}
