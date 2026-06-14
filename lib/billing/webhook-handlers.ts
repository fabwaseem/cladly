import "server-only";

import type Stripe from "stripe";

import { resetAiCreditsForUser } from "@/lib/billing/ai-credits";
import {
  customerIdFromInvoice,
  subscriptionIdFromInvoice,
} from "@/lib/billing/stripe-invoice";
import {
  resolveUserIdFromStripeCustomer,
  syncSubscriptionFromStripe,
} from "@/lib/billing/sync-subscription";
import { prisma } from "@/lib/prisma";

export async function handleCheckoutSessionCompleted(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
) {
  const userId =
    session.client_reference_id ??
    session.metadata?.userId ??
    (session.customer
      ? await resolveUserIdFromStripeCustomer(String(session.customer))
      : null);

  if (!userId) {
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    return;
  }

  if (session.customer && typeof session.customer === "string") {
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: session.customer },
    });
  }

  if (session.subscription && typeof session.subscription === "string") {
    const subscription = await stripe.subscriptions.retrieve(session.subscription);
    await syncSubscriptionFromStripe(subscription, userId);
  }
}

export async function handleSubscriptionEvent(
  subscription: Stripe.Subscription,
) {
  const userId =
    subscription.metadata?.userId ??
    (subscription.customer
      ? await resolveUserIdFromStripeCustomer(String(subscription.customer))
      : null);

  if (userId) {
    await syncSubscriptionFromStripe(subscription, userId);
  }
}

export async function handleInvoiceSubscriptionEvent(
  stripe: Stripe,
  invoice: Stripe.Invoice,
) {
  const customerId = customerIdFromInvoice(invoice);
  if (!customerId) {
    return;
  }

  const userId = await resolveUserIdFromStripeCustomer(customerId);
  if (!userId) {
    return;
  }

  const subscriptionId = subscriptionIdFromInvoice(invoice);
  if (!subscriptionId) {
    return;
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const previous = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscriptionId },
    select: { currentPeriodStart: true },
  });

  await syncSubscriptionFromStripe(subscription, userId);

  const periodStart =
    subscription.items.data[0]?.current_period_start ??
    subscription.start_date;
  const isNewPeriod =
    !previous ||
    previous.currentPeriodStart.getTime() !== periodStart * 1000;

  if (isNewPeriod) {
    await resetAiCreditsForUser(userId);
  }
}
