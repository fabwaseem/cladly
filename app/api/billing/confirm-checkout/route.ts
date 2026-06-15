import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { isPaddleConfigured } from "@/lib/billing/paddle";
import { syncSubscriptionsForUser } from "@/lib/billing/sync-subscription";

const BodySchema = z.object({
  transactionId: z.string().min(1).optional(),
});

/** Fallback when webhooks are misconfigured locally — sync from Paddle after checkout. */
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

  const result = await syncSubscriptionsForUser(session.user.id);

  return NextResponse.json({ ok: true, synced: result.synced });
}
