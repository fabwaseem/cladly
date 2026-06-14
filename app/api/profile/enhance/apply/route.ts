import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireAiEnabled } from "@/lib/ai/guard";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { applyPageEnhancement } from "@/lib/services/page-enhancement-apply";
import { getAccessibleProfile } from "@/lib/api/profile-access";
import { profileWithBlocksInclude } from "@/lib/services/profile";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const aiDenied = requireAiEnabled();
  if (aiDenied) return aiDenied;

  const denied = await requireFeature(session.user.id, "aiEnhance");
  if (denied) return upgradeRequiredResponse(denied);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const profileId =
    typeof body === "object" &&
    body !== null &&
    "profileId" in body &&
    typeof body.profileId === "string"
      ? body.profileId
      : null;

  if (!profileId) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const owned = await getAccessibleProfile(profileId, session.user.id);
  if (!owned) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const result = await applyPageEnhancement(profileId, session.user.id, body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const updated = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  if (!updated) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ profile: await serializeProfile(updated) });
}
