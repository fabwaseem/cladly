import type { PlanTier } from "@/lib/billing/tiers";

export type AdminSubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "all";

export type AdminSubscriptionSortField =
  | "createdAt"
  | "currentPeriodEnd"
  | "plan"
  | "status";

export type AdminSubscriptionSortDirection = "asc" | "desc";

export type AdminSubscriptionListItem = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userStatus: string;
  plan: PlanTier;
  status: string;
  billingInterval: "monthly" | "yearly" | "unknown";
  stripeSubscriptionId: string;
  stripePriceId: string;
  stripeCustomerId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
};

export type AdminSubscriptionListResult = {
  subscriptions: AdminSubscriptionListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type AdminRevenueTopCustomer = {
  userId: string | null;
  name: string;
  email: string | null;
  stripeCustomerId: string;
  totalPaidUsd: number;
};

export type AdminFailedPaymentItem = {
  id: string;
  userId: string | null;
  userEmail: string | null;
  amountUsd: number;
  status: string;
  createdAt: string;
  hostedInvoiceUrl: string | null;
};

export type AdminCouponItem = {
  id: string;
  name: string | null;
  percentOff: number | null;
  amountOff: number | null;
  currency: string | null;
  duration: string;
  durationInMonths: number | null;
  valid: boolean;
  timesRedeemed: number;
  maxRedemptions: number | null;
  redeemBy: string | null;
};

export type AdminPromoCodeItem = {
  id: string;
  code: string;
  couponId: string;
  active: boolean;
  timesRedeemed: number;
  maxRedemptions: number | null;
  expiresAt: string | null;
};

export type AdminRevenueStats = {
  source: "stripe" | "estimated";
  rangeDays: number;
  monthlyRevenueUsd: number;
  annualRevenueUsd: number;
  refundsUsd: number;
  failedPaymentsCount: number;
  activeSubscriptions: number;
  trialingSubscriptions: number;
  pastDueSubscriptions: number;
  topCustomers: AdminRevenueTopCustomer[];
  failedPayments: AdminFailedPaymentItem[];
};

export type AdminSubscriptionAction =
  | "change_plan"
  | "grant_comp"
  | "cancel"
  | "reactivate"
  | "extend_trial"
  | "sync"
  | "refund";
