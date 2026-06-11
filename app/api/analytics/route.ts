import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { getInsights } from "@/lib/services/analytics";

const ALLOWED_DAYS = [7, 30, 90];

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const daysParam = Number(request.nextUrl.searchParams.get("days") ?? 30);
  const days = ALLOWED_DAYS.includes(daysParam) ? daysParam : 30;

  const insights = await getInsights(owned.profileId, days);

  return NextResponse.json({ insights });
}
