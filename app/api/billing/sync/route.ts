import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { isPaddleConfigured } from "@/lib/billing/paddle";
import { syncSubscriptionsForUser } from "@/lib/billing/sync-subscription";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled() || !isPaddleConfigured()) {
    return NextResponse.json({ error: "Billing is not enabled." }, { status: 403 });
  }

  const result = await syncSubscriptionsForUser(session.user.id);
  return NextResponse.json(result);
}
