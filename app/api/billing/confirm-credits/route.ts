import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { grantCreditPackForTransaction } from "@/lib/billing/credit-pack-grant";
import { isPaddleConfigured } from "@/lib/billing/paddle";

const BodySchema = z.object({
  transactionId: z.string().min(1),
});

/** Fallback when webhooks lag — sync credit pack from Paddle after checkout. */
export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled() || !isPaddleConfigured()) {
    return NextResponse.json({ error: "Billing is not enabled." }, { status: 403 });
  }

  const parsed = BodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const result = await grantCreditPackForTransaction(
    session.user.id,
    parsed.data.transactionId,
    "client_confirm",
  );

  return NextResponse.json({ ok: true, granted: result.granted });
}
