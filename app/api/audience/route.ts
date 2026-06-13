import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import { getAudience } from "@/lib/services/analytics";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const denied = await requireFeature(session.user.id, "audienceDashboard");
  if (denied) return upgradeRequiredResponse(denied);

  const audience = await getAudience(owned.profileId);

  return NextResponse.json({ audience });
}
