"use client";

import type { QueryClient } from "@tanstack/react-query";

import type { BillingStatusDto } from "@/lib/api/billing-client";
import { confirmCheckout, confirmCreditPurchase } from "@/lib/api/billing-client";
import type { PaddleCheckoutCompletedDetail } from "@/lib/billing/paddle-checkout-events";
import { PLAN_QUERY_KEY } from "@/lib/hooks/use-plan";
import { toast } from "@/lib/toast";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function refreshBillingAfterCheckout(
  queryClient: QueryClient,
  detail: PaddleCheckoutCompletedDetail,
  options?: { showToast?: boolean },
): Promise<void> {
  const showToast = options?.showToast ?? true;

  if (detail.kind === "credit_pack") {
    if (showToast) {
      toast.success("Cladly credits added to your account");
    }

    const previousPurchased = queryClient.getQueryData<BillingStatusDto>(
      PLAN_QUERY_KEY,
    )?.usage.aiCreditsPurchased;

    for (let attempt = 0; attempt < 6; attempt++) {
      if (detail.transactionId) {
        try {
          await confirmCreditPurchase(detail.transactionId);
        } catch {
          // Paddle may still be settling the transaction.
        }
      }

      await queryClient.refetchQueries({ queryKey: PLAN_QUERY_KEY });
      const next = queryClient.getQueryData<BillingStatusDto>(PLAN_QUERY_KEY);
      if (
        next &&
        previousPurchased !== undefined &&
        next.usage.aiCreditsPurchased > previousPurchased
      ) {
        return;
      }

      if (attempt < 5) {
        await sleep(750);
      }
    }
    return;
  }

  if (showToast) {
    toast.success("Subscription updated");
  }

  try {
    await confirmCheckout();
  } catch {
    // Webhook may have already synced.
  }

  await queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY });
}
