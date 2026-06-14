import "server-only";

import type Stripe from "stripe";

import type {
  AdminCouponItem,
  AdminFailedPaymentItem,
  AdminPromoCodeItem,
  AdminRevenueStats,
  AdminRevenueTopCustomer,
} from "@/lib/admin/subscription-types";
import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";
import { prisma } from "@/lib/prisma";

const PLAN_MRR_USD = {
  pro: { monthly: 9, yearly: 86 / 12 },
  business: { monthly: 24, yearly: 230 / 12 },
} as const;

function centsToUsd(cents: number) {
  return Math.round(cents) / 100;
}

async function mapTopCustomers(
  totals: Map<string, number>,
): Promise<AdminRevenueTopCustomer[]> {
  const customerIds = [...totals.keys()];
  if (customerIds.length === 0) return [];

  const users = await prisma.user.findMany({
    where: { stripeCustomerId: { in: customerIds } },
    select: { id: true, name: true, email: true, stripeCustomerId: true },
  });

  const userByCustomer = new Map(
    users
      .filter((u) => u.stripeCustomerId)
      .map((u) => [u.stripeCustomerId!, u]),
  );

  return [...totals.entries()]
    .map(([stripeCustomerId, totalCents]) => {
      const user = userByCustomer.get(stripeCustomerId);
      return {
        userId: user?.id ?? null,
        name: user?.name ?? stripeCustomerId,
        email: user?.email ?? null,
        stripeCustomerId,
        totalPaidUsd: centsToUsd(totalCents),
      };
    })
    .sort((a, b) => b.totalPaidUsd - a.totalPaidUsd)
    .slice(0, 10);
}

export async function fetchStripeRevenueStats(
  rangeDays: number,
): Promise<AdminRevenueStats> {
  const stripe = getStripe();
  const since = Math.floor((Date.now() - rangeDays * 86_400_000) / 1000);

  let grossCents = 0;
  let refundsCents = 0;
  const customerTotals = new Map<string, number>();
  const failedPayments: AdminFailedPaymentItem[] = [];

  for await (const invoice of stripe.invoices.list({
    created: { gte: since },
    limit: 100,
  })) {
    const customerId =
      typeof invoice.customer === "string"
        ? invoice.customer
        : invoice.customer?.id;

    if (invoice.status === "paid" && invoice.amount_paid) {
      grossCents += invoice.amount_paid;
      if (customerId) {
        customerTotals.set(
          customerId,
          (customerTotals.get(customerId) ?? 0) + invoice.amount_paid,
        );
      }
    }

    if (
      invoice.status === "open" &&
      (invoice.attempt_count ?? 0) > 0 &&
      failedPayments.length < 20
    ) {
      const user = customerId
        ? await prisma.user.findFirst({
            where: { stripeCustomerId: customerId },
            select: { id: true, email: true },
          })
        : null;

      failedPayments.push({
        id: invoice.id,
        userId: user?.id ?? null,
        userEmail: user?.email ?? null,
        amountUsd: centsToUsd(invoice.amount_due ?? 0),
        status: invoice.status,
        createdAt: new Date(invoice.created * 1000).toISOString(),
        hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
      });
    }
  }

  for await (const refund of stripe.refunds.list({
    created: { gte: since },
    limit: 100,
  })) {
    refundsCents += refund.amount ?? 0;
  }

  const [active, trialing, pastDue] = await Promise.all([
    prisma.subscription.count({ where: { status: "active" } }),
    prisma.subscription.count({ where: { status: "trialing" } }),
    prisma.subscription.count({ where: { status: "past_due" } }),
  ]);

  const monthlyRevenueUsd = centsToUsd(grossCents);
  const topCustomers = await mapTopCustomers(customerTotals);

  return {
    source: "stripe",
    rangeDays,
    monthlyRevenueUsd,
    annualRevenueUsd: monthlyRevenueUsd * (365 / rangeDays),
    refundsUsd: centsToUsd(refundsCents),
    failedPaymentsCount: failedPayments.length,
    activeSubscriptions: active,
    trialingSubscriptions: trialing,
    pastDueSubscriptions: pastDue,
    topCustomers,
    failedPayments,
  };
}

export async function fetchEstimatedRevenueStats(
  rangeDays: number,
): Promise<AdminRevenueStats> {
  const subs = await prisma.subscription.findMany({
    where: { status: { in: ["active", "trialing", "past_due"] } },
    select: { plan: true, stripePriceId: true, userId: true, status: true },
  });

  let mrr = 0;
  for (const sub of subs) {
    if (sub.plan === "free") continue;
    const plan = sub.plan as "pro" | "business";
    const interval = sub.stripePriceId.includes("year") ? "yearly" : "monthly";
    mrr += PLAN_MRR_USD[plan][interval === "yearly" ? "yearly" : "monthly"];
  }

  const [active, trialing, pastDue] = await Promise.all([
    prisma.subscription.count({ where: { status: "active" } }),
    prisma.subscription.count({ where: { status: "trialing" } }),
    prisma.subscription.count({ where: { status: "past_due" } }),
  ]);

  const pastDueSubs = await prisma.subscription.findMany({
    where: { status: "past_due" },
    take: 20,
    include: { user: { select: { id: true, email: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return {
    source: "estimated",
    rangeDays,
    monthlyRevenueUsd: mrr,
    annualRevenueUsd: mrr * 12,
    refundsUsd: 0,
    failedPaymentsCount: pastDue,
    activeSubscriptions: active,
    trialingSubscriptions: trialing,
    pastDueSubscriptions: pastDue,
    topCustomers: [],
    failedPayments: pastDueSubs.map((sub) => ({
      id: sub.id,
      userId: sub.userId,
      userEmail: sub.user.email,
      amountUsd: 0,
      status: "past_due",
      createdAt: sub.updatedAt.toISOString(),
      hostedInvoiceUrl: null,
    })),
  };
}

export async function getAdminRevenueStats(
  rangeDays: number,
): Promise<AdminRevenueStats> {
  if (isStripeConfigured()) {
    try {
      return await fetchStripeRevenueStats(rangeDays);
    } catch {
      return fetchEstimatedRevenueStats(rangeDays);
    }
  }
  return fetchEstimatedRevenueStats(rangeDays);
}

export async function listStripeCoupons(): Promise<AdminCouponItem[]> {
  const stripe = getStripe();
  const coupons = await stripe.coupons.list({ limit: 100 });

  return coupons.data.map((coupon) => ({
    id: coupon.id,
    name: coupon.name,
    percentOff: coupon.percent_off,
    amountOff: coupon.amount_off,
    currency: coupon.currency,
    duration: coupon.duration,
    durationInMonths: coupon.duration_in_months,
    valid: coupon.valid,
    timesRedeemed: coupon.times_redeemed ?? 0,
    maxRedemptions: coupon.max_redemptions,
    redeemBy: coupon.redeem_by
      ? new Date(coupon.redeem_by * 1000).toISOString()
      : null,
  }));
}

export async function createStripeCoupon(input: {
  name: string;
  percentOff?: number;
  amountOff?: number;
  currency?: string;
  duration: "once" | "repeating" | "forever";
  durationInMonths?: number;
  maxRedemptions?: number;
  redeemBy?: Date;
}) {
  const stripe = getStripe();
  return stripe.coupons.create({
    name: input.name,
    percent_off: input.percentOff,
    amount_off: input.amountOff,
    currency: input.amountOff ? (input.currency ?? "usd") : undefined,
    duration: input.duration,
    duration_in_months:
      input.duration === "repeating" ? input.durationInMonths : undefined,
    max_redemptions: input.maxRedemptions,
    redeem_by: input.redeemBy
      ? Math.floor(input.redeemBy.getTime() / 1000)
      : undefined,
  });
}

export async function listStripePromoCodes(): Promise<AdminPromoCodeItem[]> {
  const stripe = getStripe();
  const codes = await stripe.promotionCodes.list({ limit: 100 });

  return codes.data.map((code) => {
    const coupon = code.promotion?.coupon;
    const couponId =
      typeof coupon === "string" ? coupon : coupon?.id ?? "";

    return {
      id: code.id,
      code: code.code,
      couponId,
      active: code.active,
      timesRedeemed: code.times_redeemed ?? 0,
      maxRedemptions: code.max_redemptions,
      expiresAt: code.expires_at
        ? new Date(code.expires_at * 1000).toISOString()
        : null,
    };
  });
}

export async function createStripePromoCode(input: {
  couponId: string;
  code: string;
  maxRedemptions?: number;
  expiresAt?: Date;
}) {
  const stripe = getStripe();
  return stripe.promotionCodes.create({
    promotion: { coupon: input.couponId, type: "coupon" },
    code: input.code,
    max_redemptions: input.maxRedemptions,
    expires_at: input.expiresAt
      ? Math.floor(input.expiresAt.getTime() / 1000)
      : undefined,
  });
}

export async function refundStripePayment(input: {
  paymentIntentId?: string;
  chargeId?: string;
  amount?: number;
  reason?: Stripe.RefundCreateParams.Reason;
}) {
  const stripe = getStripe();
  return stripe.refunds.create({
    payment_intent: input.paymentIntentId,
    charge: input.chargeId,
    amount: input.amount,
    reason: input.reason ?? "requested_by_customer",
  });
}
