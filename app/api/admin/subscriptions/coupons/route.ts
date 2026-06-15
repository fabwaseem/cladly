import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminApi } from "@/lib/api/admin-guard";
import {
  createPaddleDiscount,
  createPaddlePromoCode,
  listPaddleDiscounts,
  listPaddlePromoCodes,
} from "@/lib/billing/paddle-admin";
import { isPaddleConfigured } from "@/lib/billing/paddle";

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  if (!isPaddleConfigured()) {
    return NextResponse.json({
      coupons: [],
      promoCodes: [],
      paddleConfigured: false,
    });
  }

  const [coupons, promoCodes] = await Promise.all([
    listPaddleDiscounts(),
    listPaddlePromoCodes(),
  ]);

  return NextResponse.json({ coupons, promoCodes, paddleConfigured: true });
}

const couponSchema = z.object({
  type: z.literal("coupon"),
  description: z.string().min(1),
  discountType: z.enum(["flat", "percentage"]),
  amount: z.string().min(1),
  code: z.string().optional(),
  usageLimit: z.number().optional(),
  expiresAt: z.string().datetime().optional(),
});

const promoSchema = z.object({
  type: z.literal("promo"),
  description: z.string().min(1),
  discountType: z.enum(["flat", "percentage"]),
  amount: z.string().min(1),
  code: z.string().min(2),
  usageLimit: z.number().optional(),
  expiresAt: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  if (!isPaddleConfigured()) {
    return NextResponse.json(
      { error: "Paddle is not configured." },
      { status: 503 },
    );
  }

  try {
    const body = z
      .discriminatedUnion("type", [couponSchema, promoSchema])
      .parse(await request.json());

    if (body.type === "coupon") {
      const coupon = await createPaddleDiscount({
        description: body.description,
        type: body.discountType,
        amount: body.amount,
        code: body.code,
        usageLimit: body.usageLimit,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      });
      return NextResponse.json({ ok: true, couponId: coupon.id });
    }

    const promo = await createPaddlePromoCode({
      description: body.description,
      type: body.discountType,
      amount: body.amount,
      code: body.code,
      usageLimit: body.usageLimit,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
    });
    return NextResponse.json({ ok: true, promoCodeId: promo.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
