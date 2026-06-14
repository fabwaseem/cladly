import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  createStripeCoupon,
  createStripePromoCode,
  listStripeCoupons,
  listStripePromoCodes,
} from "@/lib/billing/stripe-admin";
import { isStripeConfigured } from "@/lib/billing/stripe";

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  if (!isStripeConfigured()) {
    return NextResponse.json({
      coupons: [],
      promoCodes: [],
      stripeConfigured: false,
    });
  }

  const [coupons, promoCodes] = await Promise.all([
    listStripeCoupons(),
    listStripePromoCodes(),
  ]);

  return NextResponse.json({ coupons, promoCodes, stripeConfigured: true });
}

const couponSchema = z.object({
  type: z.literal("coupon"),
  name: z.string().min(1),
  percentOff: z.number().min(1).max(100).optional(),
  amountOff: z.number().min(1).optional(),
  duration: z.enum(["once", "repeating", "forever"]),
  durationInMonths: z.number().optional(),
  maxRedemptions: z.number().optional(),
});

const promoSchema = z.object({
  type: z.literal("promo"),
  couponId: z.string().min(1),
  code: z.string().min(2),
  maxRedemptions: z.number().optional(),
});

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 503 },
    );
  }

  try {
    const body = z
      .discriminatedUnion("type", [couponSchema, promoSchema])
      .parse(await request.json());

    if (body.type === "coupon") {
      if (!body.percentOff && !body.amountOff) {
        return NextResponse.json(
          { error: "Provide percentOff or amountOff." },
          { status: 400 },
        );
      }
      const coupon = await createStripeCoupon(body);
      return NextResponse.json({ ok: true, couponId: coupon.id });
    }

    const promo = await createStripePromoCode(body);
    return NextResponse.json({ ok: true, promoCodeId: promo.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
