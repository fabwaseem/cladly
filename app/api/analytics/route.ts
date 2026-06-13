import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { getBillingLimits, requireFeature } from "@/lib/billing/access";
import { getInsights } from "@/lib/services/analytics";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const limits = await getBillingLimits(session.user.id);
  const daysParam = Number(
    request.nextUrl.searchParams.get("days") ?? limits.maxAnalyticsDays,
  );
  let days = [7, 30, 90].includes(daysParam) ? daysParam : limits.maxAnalyticsDays;
  days = Math.min(days, limits.maxAnalyticsDays);

  if (days > 7) {
    const denied = await requireFeature(session.user.id, "analyticsAdvanced");
    if (denied) return upgradeRequiredResponse(denied);
  }

  const insights = await getInsights(owned.profileId, days);

  return NextResponse.json({ insights });
}
