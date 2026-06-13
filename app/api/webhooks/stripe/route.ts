import { NextResponse, type NextRequest } from "next/server";

import { getStripe } from "@/lib/billing/stripe";
import {
  handleCheckoutSessionCompleted,
  handleInvoiceSubscriptionEvent,
  handleSubscriptionEvent,
} from "@/lib/billing/webhook-handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_succeeded",
  "invoice.payment_failed",
]);

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    console.error("[stripe webhook] STRIPE_WEBHOOK_SECRET is not configured");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    console.error("[stripe webhook] Missing stripe-signature header");
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const stripe = getStripe();
  const body = Buffer.from(await request.arrayBuffer()).toString("utf8");

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[stripe webhook] Signature verification failed:", message);
    if (process.env.NODE_ENV === "development") {
      console.error(
        "[stripe webhook] Local dev: copy the whsec_... signing secret from `stripe listen --forward-to localhost:3000/api/webhooks/stripe` into STRIPE_WEBHOOK_SECRET (not the Dashboard webhook secret).",
      );
    }
    return NextResponse.json(
      {
        error: "Invalid signature",
        ...(process.env.NODE_ENV === "development" ? { detail: message } : {}),
      },
      { status: 400 },
    );
  }

  if (!HANDLED_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(stripe, event.data.object);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await handleSubscriptionEvent(event.data.object);
        break;
      case "invoice.paid":
      case "invoice.payment_succeeded":
      case "invoice.payment_failed":
        await handleInvoiceSubscriptionEvent(stripe, event.data.object);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe webhook]", event.type, event.id, error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  console.info("[stripe webhook] Handled", event.type, event.id);
  return NextResponse.json({ received: true });
}
