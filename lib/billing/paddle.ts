import "server-only";

import { Environment, Paddle } from "@paddle/paddle-node-sdk";

import type { PaidPlanId, BillingInterval } from "@/lib/billing/plans";
import { creditPackPriceIdFromEnv } from "@/lib/billing/credit-pack";
import { getAppUrl } from "@/lib/billing/config";
import { prisma } from "@/lib/prisma";

let paddleClient: Paddle | null = null;

export function getPaddleEnvironment(): Environment {
  const env = process.env.PADDLE_ENVIRONMENT?.trim().toLowerCase();
  return env === "production" ? Environment.production : Environment.sandbox;
}

export function getPaddle(): Paddle {
  const apiKey = process.env.PADDLE_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("PADDLE_API_KEY is not configured");
  }

  if (!paddleClient) {
    paddleClient = new Paddle(apiKey, {
      environment: getPaddleEnvironment(),
    });
  }

  return paddleClient;
}

export function isValidPaddlePriceConfig(value: string | undefined): boolean {
  if (!value?.trim()) {
    return false;
  }
  return value.startsWith("pri_");
}

export class PaddlePriceConfigError extends Error {
  constructor(plan: PaidPlanId, interval: BillingInterval) {
    const envKey = priceEnvKey(plan, interval);
    super(
      `${envKey} must be a Paddle Price ID (starts with pri_), not a dollar amount.`,
    );
    this.name = "PaddlePriceConfigError";
  }
}

function priceEnvKey(plan: PaidPlanId, interval: BillingInterval): string {
  if (plan === "pro") {
    return interval === "yearly"
      ? "PADDLE_PRICE_PRO_YEARLY"
      : "PADDLE_PRICE_PRO_MONTHLY";
  }
  return interval === "yearly"
    ? "PADDLE_PRICE_BUSINESS_YEARLY"
    : "PADDLE_PRICE_BUSINESS_MONTHLY";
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
    throw new PaddlePriceConfigError(plan, interval);
  }

  if (!isValidPaddlePriceConfig(priceId)) {
    throw new PaddlePriceConfigError(plan, interval);
  }

  return priceId;
}

export function isPaddleConfigured(): boolean {
  return Boolean(
    process.env.PADDLE_API_KEY?.trim() &&
      process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim() &&
      isValidPaddlePriceConfig(process.env.PADDLE_PRICE_PRO_MONTHLY) &&
      isValidPaddlePriceConfig(process.env.PADDLE_PRICE_BUSINESS_MONTHLY),
  );
}

export function isYearlyBillingAvailable(): boolean {
  return (
    isValidPaddlePriceConfig(process.env.PADDLE_PRICE_PRO_YEARLY) &&
    isValidPaddlePriceConfig(process.env.PADDLE_PRICE_BUSINESS_YEARLY)
  );
}

export { isCreditPackConfigured, isCreditPackPriceId } from "@/lib/billing/credit-pack";

export function creditPackPriceId(): string {
  const priceId = creditPackPriceIdFromEnv();
  if (!priceId || !isValidPaddlePriceConfig(priceId)) {
    throw new Error(
      "PADDLE_PRICE_CREDIT_PACK must be a Paddle Price ID (starts with pri_).",
    );
  }
  return priceId;
}

export async function getOrCreatePaddleCustomer(userId: string, email: string) {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { paddleCustomerId: true },
  });

  if (existing?.paddleCustomerId) {
    return existing.paddleCustomerId;
  }

  const paddle = getPaddle();
  const customer = await paddle.customers.create({
    email,
    customData: { userId },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { paddleCustomerId: customer.id },
  });

  return customer.id;
}

export function planFromPriceId(priceId: string): PaidPlanId | null {
  const proPrices = [
    process.env.PADDLE_PRICE_PRO_MONTHLY,
    process.env.PADDLE_PRICE_PRO_YEARLY,
  ].filter(Boolean);
  const businessPrices = [
    process.env.PADDLE_PRICE_BUSINESS_MONTHLY,
    process.env.PADDLE_PRICE_BUSINESS_YEARLY,
  ].filter(Boolean);

  if (proPrices.includes(priceId)) return "pro";
  if (businessPrices.includes(priceId)) return "business";
  return null;
}

export function billingIntervalFromPriceId(
  priceId: string,
): BillingInterval {
  const yearlyPrices = [
    process.env.PADDLE_PRICE_PRO_YEARLY,
    process.env.PADDLE_PRICE_BUSINESS_YEARLY,
  ].filter(Boolean);

  return yearlyPrices.includes(priceId) ? "yearly" : "monthly";
}

export async function createCustomerPortalSession(
  customerId: string,
  subscriptionIds: string[],
) {
  const paddle = getPaddle();
  return paddle.customerPortalSessions.create(customerId, subscriptionIds);
}

export function getCheckoutSuccessUrl(): string {
  const appUrl = getAppUrl();
  return `${appUrl}/dashboard/billing?checkout=success`;
}

export function getCheckoutCancelUrl(): string {
  const appUrl = getAppUrl();
  return `${appUrl}/dashboard/billing?checkout=canceled`;
}

export type CheckoutSessionPayload =
  | SubscriptionCheckoutPayload
  | CreditPackCheckoutPayload;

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

export async function buildCheckoutPayload(options: {
  userId: string;
  email: string;
  plan: PaidPlanId;
  interval?: BillingInterval;
}): Promise<CheckoutSessionPayload> {
  const interval = options.interval ?? "monthly";
  const priceId = priceIdForPlan(options.plan, interval);

  let customerId: string | null = null;
  const user = await prisma.user.findUnique({
    where: { id: options.userId },
    select: { paddleCustomerId: true },
  });
  customerId = user?.paddleCustomerId ?? null;

  if (!customerId) {
    try {
      customerId = await getOrCreatePaddleCustomer(options.userId, options.email);
    } catch {
      customerId = null;
    }
  }

  return {
    kind: "subscription",
    priceId,
    customerId,
    customerEmail: options.email,
    customData: {
      userId: options.userId,
      plan: options.plan,
      interval,
    },
    successUrl: getCheckoutSuccessUrl(),
    settings: {
      displayMode: "overlay",
      theme: "light",
      allowDiscountRemoval: true,
    },
  };
}

export async function buildCreditPackCheckoutPayload(options: {
  userId: string;
  email: string;
}): Promise<CreditPackCheckoutPayload> {
  const priceId = creditPackPriceId();

  let customerId: string | null = null;
  const user = await prisma.user.findUnique({
    where: { id: options.userId },
    select: { paddleCustomerId: true },
  });
  customerId = user?.paddleCustomerId ?? null;

  if (!customerId) {
    try {
      customerId = await getOrCreatePaddleCustomer(options.userId, options.email);
    } catch {
      customerId = null;
    }
  }

  return {
    kind: "credit_pack",
    priceId,
    customerId,
    customerEmail: options.email,
    customData: {
      userId: options.userId,
      type: "credit_pack",
    },
    successUrl: `${getAppUrl()}/dashboard/billing?checkout=credits`,
    settings: {
      displayMode: "overlay",
      theme: "light",
      allowDiscountRemoval: true,
    },
  };
}
