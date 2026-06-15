import "server-only";

import type {
  AdminCouponItem,
  AdminFailedPaymentItem,
  AdminPromoCodeItem,
  AdminRevenueStats,
  AdminRevenueTopCustomer,
} from "@/lib/admin/subscription-types";
import { getPaddle, isPaddleConfigured } from "@/lib/billing/paddle";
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
    where: { paddleCustomerId: { in: customerIds } },
    select: { id: true, name: true, email: true, paddleCustomerId: true },
  });

  const userByCustomer = new Map(
    users
      .filter((u) => u.paddleCustomerId)
      .map((u) => [u.paddleCustomerId!, u]),
  );

  return [...totals.entries()]
    .map(([paddleCustomerId, totalCents]) => {
      const user = userByCustomer.get(paddleCustomerId);
      return {
        userId: user?.id ?? null,
        name: user?.name ?? paddleCustomerId,
        email: user?.email ?? null,
        paddleCustomerId,
        totalPaidUsd: centsToUsd(totalCents),
      };
    })
    .sort((a, b) => b.totalPaidUsd - a.totalPaidUsd)
    .slice(0, 10);
}

export async function fetchPaddleRevenueStats(
  rangeDays: number,
): Promise<AdminRevenueStats> {
  const paddle = getPaddle();
  const since = new Date(Date.now() - rangeDays * 86_400_000).toISOString();

  let grossCents = 0;
  let refundsCents = 0;
  const customerTotals = new Map<string, number>();
  const failedPayments: AdminFailedPaymentItem[] = [];

  const transactionCollection = paddle.transactions.list({
    status: ["completed", "past_due", "billed"],
    "billedAt[GTE]": since,
  });

  for await (const transaction of transactionCollection) {
    const customerId = transaction.customerId;
    const amount = Number.parseInt(transaction.details?.totals?.total ?? "0", 10);

    if (transaction.status === "completed" && amount > 0) {
      grossCents += amount;
      if (customerId) {
        customerTotals.set(
          customerId,
          (customerTotals.get(customerId) ?? 0) + amount,
        );
      }
    }

    if (
      transaction.status === "past_due" &&
      failedPayments.length < 20
    ) {
      const user = customerId
        ? await prisma.user.findFirst({
            where: { paddleCustomerId: customerId },
            select: { id: true, email: true },
          })
        : null;

      failedPayments.push({
        id: transaction.id,
        userId: user?.id ?? null,
        userEmail: user?.email ?? null,
        amountUsd: centsToUsd(amount),
        status: transaction.status,
        createdAt: transaction.createdAt,
        invoiceUrl: null,
      });
    }
  }

  const adjustmentCollection = paddle.adjustments.list({
    status: ["approved"],
  });

  for await (const adjustment of adjustmentCollection) {
    if (adjustment.createdAt < since) continue;
    if (adjustment.action === "refund") {
      const amount = Number.parseInt(adjustment.totals?.total ?? "0", 10);
      refundsCents += Math.abs(amount);
    }
  }

  const [active, trialing, pastDue] = await Promise.all([
    prisma.subscription.count({ where: { status: "active" } }),
    prisma.subscription.count({ where: { status: "trialing" } }),
    prisma.subscription.count({ where: { status: "past_due" } }),
  ]);

  const monthlyRevenueUsd = centsToUsd(grossCents);
  const topCustomers = await mapTopCustomers(customerTotals);

  return {
    source: "paddle",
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
    select: { plan: true, billingCycle: true, userId: true, status: true },
  });

  let mrr = 0;
  for (const sub of subs) {
    if (sub.plan === "free") continue;
    const plan = sub.plan as "pro" | "business";
    mrr += PLAN_MRR_USD[plan][sub.billingCycle === "yearly" ? "yearly" : "monthly"];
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
      invoiceUrl: null,
    })),
  };
}

export async function getAdminRevenueStats(
  rangeDays: number,
): Promise<AdminRevenueStats> {
  if (isPaddleConfigured()) {
    try {
      return await fetchPaddleRevenueStats(rangeDays);
    } catch {
      return fetchEstimatedRevenueStats(rangeDays);
    }
  }
  return fetchEstimatedRevenueStats(rangeDays);
}

export async function listPaddleDiscounts(): Promise<AdminCouponItem[]> {
  const paddle = getPaddle();
  const discounts: AdminCouponItem[] = [];

  const discountCollection = paddle.discounts.list({ status: ["active", "archived"] });
  for await (const discount of discountCollection) {
    discounts.push({
      id: discount.id,
      description: discount.description ?? null,
      type: discount.type,
      amount: discount.amount,
      currencyCode: discount.currencyCode ?? null,
      recur: discount.recur,
      maximumRecurringIntervals: discount.maximumRecurringIntervals ?? null,
      status: discount.status,
      timesUsed: discount.timesUsed ?? 0,
      usageLimit: discount.usageLimit ?? null,
      expiresAt: discount.expiresAt ?? null,
      code: discount.code ?? null,
      enabledForCheckout: discount.enabledForCheckout,
    });
  }

  return discounts;
}

export async function createPaddleDiscount(input: {
  description: string;
  type: "flat" | "flat_per_seat" | "percentage";
  amount: string;
  currencyCode?: string;
  code?: string;
  recur?: boolean;
  maximumRecurringIntervals?: number;
  usageLimit?: number;
  expiresAt?: Date;
  enabledForCheckout?: boolean;
}) {
  const paddle = getPaddle();
  return paddle.discounts.create({
    description: input.description,
    type: input.type,
    amount: input.amount,
    currencyCode: (input.currencyCode ?? "USD") as "USD",
    code: input.code,
    recur: input.recur,
    maximumRecurringIntervals: input.maximumRecurringIntervals,
    usageLimit: input.usageLimit,
    expiresAt: input.expiresAt?.toISOString(),
    enabledForCheckout: input.enabledForCheckout ?? true,
  });
}

export async function listPaddlePromoCodes(): Promise<AdminPromoCodeItem[]> {
  const discounts = await listPaddleDiscounts();
  return discounts
    .filter((d) => d.code)
    .map((d) => ({
      id: d.id,
      code: d.code!,
      discountId: d.id,
      active: d.status === "active",
      timesRedeemed: d.timesUsed,
      maxRedemptions: d.usageLimit,
      expiresAt: d.expiresAt,
    }));
}

export async function createPaddlePromoCode(input: {
  description: string;
  type: "flat" | "percentage";
  amount: string;
  code: string;
  currencyCode?: string;
  usageLimit?: number;
  expiresAt?: Date;
}) {
  return createPaddleDiscount({
    description: input.description,
    type: input.type,
    amount: input.amount,
    currencyCode: input.currencyCode,
    code: input.code,
    usageLimit: input.usageLimit,
    expiresAt: input.expiresAt,
    enabledForCheckout: true,
  });
}

export async function refundPaddleTransaction(input: {
  transactionId: string;
  amount?: string;
  reason?: string;
}) {
  const paddle = getPaddle();
  if (input.amount) {
    return paddle.adjustments.create({
      action: "refund",
      transactionId: input.transactionId,
      reason: input.reason ?? "customer_request",
      type: "partial",
      items: [
        {
          itemId: "",
          type: "partial",
          amount: input.amount,
        },
      ],
    });
  }

  return paddle.adjustments.create({
    action: "refund",
    transactionId: input.transactionId,
    reason: input.reason ?? "customer_request",
    type: "full",
  });
}
