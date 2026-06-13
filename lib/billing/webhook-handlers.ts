import "server-only";

import type Stripe from "stripe";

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

  if (userId && session.customer && typeof session.customer === "string") {
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: session.customer },
    });
  }

  if (userId && session.subscription && typeof session.subscription === "string") {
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
  await syncSubscriptionFromStripe(subscription, userId);
}
