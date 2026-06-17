import type { CheckoutSessionPayload } from "@/lib/api/billing-client";

import {
  getPaddleCheckoutSettings,
  type PaddleCheckoutTheme,
} from "@/lib/billing/paddle-theme";

export function buildPaddleCheckoutOpenOptions(
  checkout: CheckoutSessionPayload,
  theme: PaddleCheckoutTheme,
) {
  return {
    items: [{ priceId: checkout.priceId, quantity: 1 }],
    customer: checkout.customerId
      ? { id: checkout.customerId }
      : { email: checkout.customerEmail },
    customData: checkout.customData,
    settings: {
      ...getPaddleCheckoutSettings({
        theme,
        allowDiscountRemoval: checkout.settings.allowDiscountRemoval,
        allowLogout: !checkout.customerId,
      }),
    },
  };
}
