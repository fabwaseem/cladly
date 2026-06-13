import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { requireOwnedProfileId } from "@/lib/api/profile-access";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import { subscribersToCsv } from "@/lib/services/analytics";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const owned = await requireOwnedProfileId(request, session.user.id);
  if (owned.response) return owned.response;

  const denied = await requireFeature(session.user.id, "audienceExport");
  if (denied) return upgradeRequiredResponse(denied);

  const profile = await prisma.profile.findUnique({
    where: { id: owned.profileId },
    select: { id: true, username: true },
  });

  if (!profile) {
    return NextResponse.json({ error: "No profile yet" }, { status: 404 });
  }

  const subscribers = await prisma.subscriber.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
    select: {
      email: true,
      name: true,
      source: true,
      country: true,
      createdAt: true,
    },
  });

  const csv = subscribersToCsv(subscribers);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${profile.username}-subscribers.csv"`,
    },
  });
}
