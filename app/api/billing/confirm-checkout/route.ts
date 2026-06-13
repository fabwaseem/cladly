import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";
import { handleCheckoutSessionCompleted } from "@/lib/billing/webhook-handlers";

const BodySchema = z.object({
  sessionId: z.string().min(1),
});

/** Fallback when webhooks are misconfigured locally — sync from Checkout Session ID. */
export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled() || !isStripeConfigured()) {
    return NextResponse.json({ error: "Billing is not enabled." }, { status: 403 });
  }

  const parsed = BodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.retrieve(
    parsed.data.sessionId,
  );

  const ownerId =
    checkoutSession.client_reference_id ?? checkoutSession.metadata?.userId;

  if (ownerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (checkoutSession.status !== "complete") {
    return NextResponse.json(
      { error: "Checkout session is not complete" },
      { status: 400 },
    );
  }

  await handleCheckoutSessionCompleted(stripe, checkoutSession);

  return NextResponse.json({ ok: true });
}
