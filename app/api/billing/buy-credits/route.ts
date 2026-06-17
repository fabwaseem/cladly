import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import {
  buildCreditPackCheckoutPayload,
  isPaddleConfigured,
} from "@/lib/billing/paddle";
import { isCreditPackConfigured } from "@/lib/billing/credit-pack";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled()) {
    return NextResponse.json(
      { error: "Billing is not enabled during beta." },
      { status: 403 },
    );
  }

  if (!isPaddleConfigured() || !isCreditPackConfigured()) {
    return NextResponse.json(
      { error: "Credit pack checkout is not configured." },
      { status: 503 },
    );
  }

  try {
    const checkout = await buildCreditPackCheckoutPayload({
      userId: session.user.id,
      email: session.user.email,
    });

    return NextResponse.json(checkout);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not start credit pack checkout",
      },
      { status: 503 },
    );
  }
}
