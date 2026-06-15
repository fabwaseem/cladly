import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import {
  buildCheckoutPayload,
  isPaddleConfigured,
  PaddlePriceConfigError,
} from "@/lib/billing/paddle";
import { prisma } from "@/lib/prisma";

import type { BillingInterval } from "@/lib/billing/plans";

const BodySchema = z.object({
  plan: z.enum(["pro", "business"]),
  interval: z.enum(["monthly", "yearly"]).optional(),
});

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled()) {
    return NextResponse.json(
      { error: "Billing is not enabled during beta." },
      { status: 403 },
    );
  }

  if (!isPaddleConfigured()) {
    return NextResponse.json(
      { error: "Paddle is not configured." },
      { status: 503 },
    );
  }

  const parsed = BodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const existingSubscription = await prisma.subscription.findFirst({
    where: {
      userId: session.user.id,
      status: { in: ["active", "trialing", "past_due"] },
    },
    select: { id: true },
  });

  if (existingSubscription) {
    return NextResponse.json(
      {
        error:
          "You already have an active subscription. Use billing management to change or cancel your plan.",
        code: "use_portal",
      },
      { status: 409 },
    );
  }

  try {
    const checkout = await buildCheckoutPayload({
      userId: session.user.id,
      email: session.user.email,
      plan: parsed.data.plan,
      interval: (parsed.data.interval ?? "monthly") as BillingInterval,
    });

    return NextResponse.json(checkout);
  } catch (error) {
    if (error instanceof PaddlePriceConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
