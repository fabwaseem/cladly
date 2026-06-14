import "server-only";

import type { PaidPlanId, BillingInterval } from "@/lib/billing/plans";
import { getAppUrl } from "@/lib/billing/config";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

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

export function isValidStripePriceConfig(value: string | undefined): boolean {
  if (!value?.trim()) {
    return false;
  }
  return value.startsWith("price_");
}

export class StripePriceConfigError extends Error {
  constructor(plan: PaidPlanId, interval: BillingInterval) {
    const envKey =
      plan === "pro"
        ? interval === "yearly"
          ? "STRIPE_PRICE_PRO_YEARLY"
          : "STRIPE_PRICE_PRO_MONTHLY"
        : interval === "yearly"
          ? "STRIPE_PRICE_BUSINESS_YEARLY"
          : "STRIPE_PRICE_BUSINESS_MONTHLY";
    super(
      `${envKey} must be a Stripe Price ID (starts with price_), not a dollar amount.`,
    );
    this.name = "StripePriceConfigError";
  }
}

function priceEnvKey(plan: PaidPlanId, interval: BillingInterval): string {
  if (plan === "pro") {
    return interval === "yearly"
      ? "STRIPE_PRICE_PRO_YEARLY"
      : "STRIPE_PRICE_PRO_MONTHLY";
  }
  return interval === "yearly"
    ? "STRIPE_PRICE_BUSINESS_YEARLY"
    : "STRIPE_PRICE_BUSINESS_MONTHLY";
}

export function priceIdForPlan(
  plan: PaidPlanId,
  interval: BillingInterval = "monthly",
): string {
  const envKey = priceEnvKey(plan, interval);
  const priceId = process.env[envKey];

  if (!priceId?.trim()) {
    if (interval === "yearly") {
      return priceIdForPlan(plan, "monthly");
    }
    throw new StripePriceConfigError(plan, interval);
  }

  if (!isValidStripePriceConfig(priceId)) {
    throw new StripePriceConfigError(plan, interval);
  }

  return priceId;
}

export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      isValidStripePriceConfig(process.env.STRIPE_PRICE_PRO_MONTHLY) &&
      isValidStripePriceConfig(process.env.STRIPE_PRICE_BUSINESS_MONTHLY),
  );
}

export function isYearlyBillingAvailable(): boolean {
  return (
    isValidStripePriceConfig(process.env.STRIPE_PRICE_PRO_YEARLY) &&
    isValidStripePriceConfig(process.env.STRIPE_PRICE_BUSINESS_YEARLY)
  );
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
  interval?: BillingInterval;
}) {
  const stripe = getStripe();
  const customerId = await getOrCreateStripeCustomer(options.userId, options.email);
  const appUrl = getAppUrl();
  const trialDays = getTrialPeriodDays();
  const interval = options.interval ?? "monthly";

  return stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: options.userId,
    line_items: [{ price: priceIdForPlan(options.plan, interval), quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${appUrl}/dashboard/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/dashboard/billing?checkout=canceled`,
    metadata: {
      userId: options.userId,
      plan: options.plan,
      interval,
    },
    subscription_data: {
      ...(trialDays ? { trial_period_days: trialDays } : {}),
      metadata: {
        userId: options.userId,
        plan: options.plan,
        interval,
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

/** Resolve plan tier from any configured Stripe price ID. */
export function planFromPriceId(priceId: string): PaidPlanId | null {
  const proPrices = [
    process.env.STRIPE_PRICE_PRO_MONTHLY,
    process.env.STRIPE_PRICE_PRO_YEARLY,
  ].filter(Boolean);
  const businessPrices = [
    process.env.STRIPE_PRICE_BUSINESS_MONTHLY,
    process.env.STRIPE_PRICE_BUSINESS_YEARLY,
  ].filter(Boolean);

  if (proPrices.includes(priceId)) return "pro";
  if (businessPrices.includes(priceId)) return "business";
  return null;
}

export function billingIntervalFromPriceId(
  priceId: string,
): BillingInterval {
  const yearlyPrices = [
    process.env.STRIPE_PRICE_PRO_YEARLY,
    process.env.STRIPE_PRICE_BUSINESS_YEARLY,
  ].filter(Boolean);

  return yearlyPrices.includes(priceId) ? "yearly" : "monthly";
}
