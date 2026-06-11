import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { prisma } from "@/lib/prisma";
import { subscribersToCsv } from "@/lib/services/analytics";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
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
