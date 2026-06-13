import "server-only";

import Stripe from "stripe";

import type { PaidPlanId } from "@/lib/billing/plans";
import { getAppUrl } from "@/lib/billing/config";
import { prisma } from "@/lib/prisma";

/** Matches the pinned Stripe Node SDK version (see package.json). */
export const STRIPE_API_VERSION = "2026-05-27.dahlia" as const;

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: STRIPE_API_VERSION,
    });
  }

  return stripeClient;
}

export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      isValidStripePriceConfig(process.env.STRIPE_PRICE_PRO_MONTHLY) &&
      isValidStripePriceConfig(process.env.STRIPE_PRICE_BUSINESS_MONTHLY),
  );
}

/** Stripe Checkout requires a Price object ID (`price_...`), not a dollar amount. */
export function isValidStripePriceConfig(value: string | undefined): boolean {
  if (!value?.trim()) {
    return false;
  }
  return value.startsWith("price_");
}

export class StripePriceConfigError extends Error {
  constructor(plan: PaidPlanId) {
    super(
      `STRIPE_PRICE_${plan === "pro" ? "PRO" : "BUSINESS"}_MONTHLY must be a Stripe Price ID (starts with price_), not a dollar amount. In Stripe Dashboard → Products → your plan → copy the Price ID.`,
    );
    this.name = "StripePriceConfigError";
  }
}

export function priceIdForPlan(plan: PaidPlanId): string {
  const priceId =
    plan === "pro"
      ? process.env.STRIPE_PRICE_PRO_MONTHLY
      : process.env.STRIPE_PRICE_BUSINESS_MONTHLY;

  if (!priceId?.trim()) {
    throw new StripePriceConfigError(plan);
  }

  if (!isValidStripePriceConfig(priceId)) {
    throw new StripePriceConfigError(plan);
  }

  return priceId;
}

export async function getOrCreateStripeCustomer(userId: string, email: string) {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  if (existing?.stripeCustomerId) {
    return existing.stripeCustomerId;
  }

  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email,
    metadata: { userId },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export function getTrialPeriodDays(): number | undefined {
  const raw = process.env.STRIPE_TRIAL_DAYS?.trim();
  if (!raw) {
    return undefined;
  }
  const days = Number.parseInt(raw, 10);
  return Number.isFinite(days) && days > 0 ? days : undefined;
}

export async function createCheckoutSession(options: {
  userId: string;
  email: string;
  plan: PaidPlanId;
}) {
  const stripe = getStripe();
  const customerId = await getOrCreateStripeCustomer(options.userId, options.email);
  const appUrl = getAppUrl();
  const trialDays = getTrialPeriodDays();

  return stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: options.userId,
    line_items: [{ price: priceIdForPlan(options.plan), quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${appUrl}/dashboard/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/dashboard/billing?checkout=canceled`,
    metadata: {
      userId: options.userId,
      plan: options.plan,
    },
    subscription_data: {
      ...(trialDays ? { trial_period_days: trialDays } : {}),
      metadata: {
        userId: options.userId,
        plan: options.plan,
      },
    },
  });
}

export async function createBillingPortalSession(customerId: string) {
  const stripe = getStripe();
  const appUrl = getAppUrl();

  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${appUrl}/dashboard/billing?portal=return`,
  });
}
