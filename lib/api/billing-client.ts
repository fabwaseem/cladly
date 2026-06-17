import type { BillingInterval, FeatureKey, PaidPlanId } from "@/lib/billing/plans";
import type { CreditPackConfig } from "@/lib/billing/credit-pack-config";
import type { PlanTier } from "@/lib/billing/tiers";

export type SubscriptionCheckoutPayload = {
  kind: "subscription";
  priceId: string;
  customerId: string | null;
  customerEmail: string;
  customData: {
    userId: string;
    plan: PaidPlanId;
    interval: BillingInterval;
  };
  successUrl: string;
  settings: {
    displayMode: "overlay";
    theme: "light" | "dark";
    allowDiscountRemoval: boolean;
  };
};

export type CreditPackCheckoutPayload = {
  kind: "credit_pack";
  priceId: string;
  customerId: string | null;
  customerEmail: string;
  customData: {
    userId: string;
    type: "credit_pack";
  };
  successUrl: string;
  settings: {
    displayMode: "overlay";
    theme: "light" | "dark";
    allowDiscountRemoval: boolean;
  };
};

export type CheckoutSessionPayload =
  | SubscriptionCheckoutPayload
  | CreditPackCheckoutPayload;

export type BillingStatusDto = {
  billingEnabled: boolean;
  paddleConfigured: boolean;
  creditPackAvailable: boolean;
  creditPack: CreditPackConfig;
  yearlyBillingAvailable: boolean;
  aiEnabled: boolean;
  tier: PlanTier;
  limits: {
    tier: PlanTier;
    maxTotalPages: number;
    maxPublishedPages: number;
    maxCustomPresets: number | null;
    maxAnalyticsDays: number | null;
    cladlyCredits: number;
  };
  usage: {
    pages: number;
    links: number;
    monthlyViews: number;
    aiCreditsUsed: number;
    aiCreditsRemaining: number;
    aiCreditsAllowance: number;
    aiCreditsPurchased: number;
    aiCreditsTierAllowance: number;
  };
  subscription: {
    plan: string;
    status: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
    billingCycle?: string;
    trialEndsAt?: string | null;
  } | null;
  hasPaymentMethod: boolean;
};

export type { BillingInterval, PaidPlanId };

async function billingRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
    feature?: FeatureKey;
    minimumTier?: PlanTier;
  };

  if (!response.ok) {
    const err = new Error(data.error ?? "Billing request failed") as Error & {
      code?: string;
      feature?: FeatureKey;
      minimumTier?: PlanTier;
    };
    err.code = data.code;
    err.feature = data.feature;
    err.minimumTier = data.minimumTier;
    throw err;
  }

  return data;
}

export function fetchBillingStatus() {
  return billingRequest<BillingStatusDto>("/api/billing/status");
}

export function startCheckout(plan: PaidPlanId, interval: BillingInterval = "monthly") {
  return billingRequest<SubscriptionCheckoutPayload>("/api/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan, interval }),
  });
}

export function buyCreditPack() {
  return billingRequest<CreditPackCheckoutPayload>("/api/billing/buy-credits", {
    method: "POST",
  });
}

export function confirmCheckout() {
  return billingRequest<{ ok: true; synced: number }>("/api/billing/confirm-checkout", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function confirmCreditPurchase(transactionId: string) {
  return billingRequest<{ ok: true; granted: boolean }>(
    "/api/billing/confirm-credits",
    {
      method: "POST",
      body: JSON.stringify({ transactionId }),
    },
  );
}

export function syncBilling() {
  return billingRequest<{ synced: number }>("/api/billing/sync", {
    method: "POST",
  });
}

export function upgradePlan(plan: PaidPlanId) {
  return billingRequest<{ plan: PaidPlanId; changed: boolean }>(
    "/api/billing/upgrade",
    {
      method: "POST",
      body: JSON.stringify({ plan }),
    },
  );
}

export function reactivateSubscription() {
  return billingRequest<{ reactivated: true }>("/api/billing/reactivate", {
    method: "POST",
  });
}

export function openBillingPortal() {
  return billingRequest<{ url: string }>("/api/billing/portal", {
    method: "POST",
  });
}
