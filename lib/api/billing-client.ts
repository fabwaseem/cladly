import type { BillingInterval, FeatureKey, PaidPlanId } from "@/lib/billing/plans";
import type { PlanTier } from "@/lib/billing/tiers";

export type BillingStatusDto = {
  billingEnabled: boolean;
  stripeConfigured: boolean;
  yearlyBillingAvailable: boolean;
  aiEnabled: boolean;
  tier: PlanTier;
  limits: {
    tier: PlanTier;
    maxTotalPages: number;
    maxPublishedPages: number;
    maxCustomPresets: number | null;
    maxAnalyticsDays: number | null;
    aiCreditsMonthly: number;
  };
  usage: {
    pages: number;
    links: number;
    monthlyViews: number;
    aiCreditsUsed: number;
    aiCreditsRemaining: number;
    aiCreditsAllowance: number;
    aiCreditsPeriodEnd: string;
  };
  subscription: {
    plan: string;
    status: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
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
  return billingRequest<{ url: string }>("/api/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan, interval }),
  });
}

export function confirmCheckout(sessionId: string) {
  return billingRequest<{ ok: true }>("/api/billing/confirm-checkout", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  });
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
