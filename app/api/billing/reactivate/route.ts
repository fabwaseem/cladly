import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { reactivateSubscription } from "@/lib/billing/reactivate-subscription";
import { isPaddleConfigured } from "@/lib/billing/paddle";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled() || !isPaddleConfigured()) {
    return NextResponse.json({ error: "Billing is not enabled." }, { status: 403 });
  }

  try {
    const result = await reactivateSubscription(session.user.id);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not reactivate subscription";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
