import type {
  AdminRevenueStats,
  AdminSubscriptionAction,
  AdminSubscriptionListResult,
  AdminSubscriptionSortDirection,
  AdminSubscriptionSortField,
  AdminSubscriptionStatus,
} from "@/lib/admin/subscription-types";

export type AdminSubscriptionsQuery = {
  search?: string;
  plan?: string;
  status?: AdminSubscriptionStatus;
  cancelAtPeriodEnd?: boolean;
  sortBy?: AdminSubscriptionSortField;
  sortDirection?: AdminSubscriptionSortDirection;
  page?: number;
  pageSize?: number;
};

export type AdminCouponsResult = {
  coupons: import("@/lib/admin/subscription-types").AdminCouponItem[];
  promoCodes: import("@/lib/admin/subscription-types").AdminPromoCodeItem[];
  stripeConfigured: boolean;
};

function buildQuery(params: Record<string, string | number | boolean | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

export async function fetchAdminSubscriptions(
  query: AdminSubscriptionsQuery,
): Promise<AdminSubscriptionListResult> {
  const qs = buildQuery({
    search: query.search,
    plan: query.plan,
    status: query.status,
    cancelAtPeriodEnd: query.cancelAtPeriodEnd,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    page: query.page,
    pageSize: query.pageSize,
  });

  const response = await fetch(`/api/admin/subscriptions?${qs}`);
  if (!response.ok) throw new Error("Unable to load subscriptions.");
  return response.json() as Promise<AdminSubscriptionListResult>;
}

export async function fetchAdminRevenue(rangeDays: number): Promise<AdminRevenueStats> {
  const response = await fetch(`/api/admin/subscriptions/revenue?range=${rangeDays}`);
  if (!response.ok) throw new Error("Unable to load revenue stats.");
  return response.json() as Promise<AdminRevenueStats>;
}

export async function fetchAdminCoupons(): Promise<AdminCouponsResult> {
  const response = await fetch("/api/admin/subscriptions/coupons");
  if (!response.ok) throw new Error("Unable to load coupons.");
  return response.json() as Promise<AdminCouponsResult>;
}

export async function runAdminSubscriptionAction(
  subscriptionId: string,
  action: AdminSubscriptionAction,
  payload?: {
    plan?: "pro" | "business" | "free";
    compPlan?: "free" | "pro" | "business";
    immediate?: boolean;
    trialDays?: number;
    paymentIntentId?: string;
    chargeId?: string;
    refundAmount?: number;
  },
) {
  const response = await fetch(`/api/admin/subscriptions/${subscriptionId}/actions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    ok?: boolean;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Action failed.");
  }

  return data;
}

export async function createAdminCoupon(input: {
  name: string;
  percentOff?: number;
  amountOff?: number;
  duration: "once" | "repeating" | "forever";
  durationInMonths?: number;
  maxRedemptions?: number;
}) {
  const response = await fetch("/api/admin/subscriptions/coupons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "coupon", ...input }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "Could not create coupon.");
  }

  return data;
}

export async function createAdminPromoCode(input: {
  couponId: string;
  code: string;
  maxRedemptions?: number;
}) {
  const response = await fetch("/api/admin/subscriptions/coupons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "promo", ...input }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "Could not create promo code.");
  }

  return data;
}
