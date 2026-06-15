import type { PlanTier } from "@/lib/billing/tiers";

export type AdminSubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "paused"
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
  billingCycle: "monthly" | "yearly";
  paddleSubscriptionId: string;
  paddlePriceId: string;
  paddleCustomerId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEndsAt: string | null;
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
  paddleCustomerId: string;
  totalPaidUsd: number;
};

export type AdminFailedPaymentItem = {
  id: string;
  userId: string | null;
  userEmail: string | null;
  amountUsd: number;
  status: string;
  createdAt: string;
  invoiceUrl: string | null;
};

export type AdminCouponItem = {
  id: string;
  description: string | null;
  type: string;
  amount: string;
  currencyCode: string | null;
  recur: boolean;
  maximumRecurringIntervals: number | null;
  status: string;
  timesUsed: number;
  usageLimit: number | null;
  expiresAt: string | null;
  code: string | null;
  enabledForCheckout: boolean;
};

export type AdminPromoCodeItem = {
  id: string;
  code: string;
  discountId: string;
  active: boolean;
  timesRedeemed: number;
  maxRedemptions: number | null;
  expiresAt: string | null;
};

export type AdminRevenueStats = {
  source: "paddle" | "estimated";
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
