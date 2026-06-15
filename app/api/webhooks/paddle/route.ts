import { NextResponse, type NextRequest } from "next/server";

import { getPaddle } from "@/lib/billing/paddle";
import { processPaddleWebhookEvent } from "@/lib/billing/webhook-handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HANDLED_EVENTS = new Set([
  "transaction.completed",
  "subscription.created",
  "subscription.updated",
  "subscription.canceled",
  "subscription.paused",
  "subscription.resumed",
  "customer.updated",
]);

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    console.error("[paddle webhook] PADDLE_WEBHOOK_SECRET is not configured");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("paddle-signature");
  if (!signature) {
    console.error("[paddle webhook] Missing paddle-signature header");
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = Buffer.from(await request.arrayBuffer()).toString("utf8");
  const paddle = getPaddle();

  let event;
  try {
    event = await paddle.webhooks.unmarshal(body, webhookSecret, signature);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[paddle webhook] Signature verification failed:", message);
    return NextResponse.json(
      {
        error: "Invalid signature",
        ...(process.env.NODE_ENV === "development" ? { detail: message } : {}),
      },
      { status: 400 },
    );
  }

  if (!HANDLED_EVENTS.has(event.eventType)) {
    return NextResponse.json({ received: true });
  }

  try {
    const result = await processPaddleWebhookEvent(event);
    if (result.skipped) {
      console.info("[paddle webhook] Skipped duplicate", event.eventType, event.eventId);
    } else {
      console.info("[paddle webhook] Handled", event.eventType, event.eventId);
    }
  } catch (error) {
    console.error("[paddle webhook]", event.eventType, event.eventId, error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
