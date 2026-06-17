import "server-only";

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
