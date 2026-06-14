import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { getBillingLimits, requireFeature } from "@/lib/billing/access";
import { UpgradeRequiredError } from "@/lib/billing/errors";
import { getInsights } from "@/lib/services/analytics";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const limits = await getBillingLimits(session.user.id);
  const daysParam = request.nextUrl.searchParams.get("days");
  const maxDays = limits.maxAnalyticsDays;

  let days: number | null;

  if (daysParam === "all") {
    if (maxDays !== null) {
      return upgradeRequiredResponse(
        new UpgradeRequiredError("additionalPages", "business"),
      );
    }
    days = null;
  } else {
    const parsed = Number(daysParam ?? (maxDays === null ? 90 : maxDays));
    const normalized = [7, 30, 90].includes(parsed)
      ? parsed
      : maxDays === null
        ? 90
        : maxDays;
    days =
      maxDays === null ? normalized : Math.min(normalized, maxDays);

    if (days > 7) {
      const denied = await requireFeature(session.user.id, "analyticsAdvanced");
      if (denied) return upgradeRequiredResponse(denied);
    }
  }

  const insights = await getInsights(owned.profileId, days);

  return NextResponse.json({ insights });
}
