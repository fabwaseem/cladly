import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { getBillingStatus } from "@/lib/billing/status";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const status = await getBillingStatus(session.user.id);
  return NextResponse.json(status);
}
