"use client";

import { useCallback, useEffect } from "react";

import type { CheckoutSessionPayload } from "@/lib/api/billing-client";

export type PaddleCheckoutCompletedDetail = {
  kind?: CheckoutSessionPayload["kind"];
  transactionId?: string;
};

function transactionIdFromCheckoutEvent(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;

  const record = data as Record<string, unknown>;
  if (typeof record.transaction_id === "string") return record.transaction_id;
  if (typeof record.transactionId === "string") return record.transactionId;
  return undefined;
}

export function usePaddleCheckoutCompleted(
  onComplete: (detail: PaddleCheckoutCompletedDetail) => void,
) {
  const handler = useCallback(
    (event: Event) => {
      const detail =
        (event as CustomEvent<PaddleCheckoutCompletedDetail>).detail ?? {};
      onComplete(detail);
    },
    [onComplete],
  );

  useEffect(() => {
    window.addEventListener("paddle:checkout-completed", handler);
    return () => window.removeEventListener("paddle:checkout-completed", handler);
  }, [handler]);
}

export { transactionIdFromCheckoutEvent };
