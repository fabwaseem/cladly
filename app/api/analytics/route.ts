import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { prisma } from "@/lib/prisma";
import { getInsights } from "@/lib/services/analytics";

const ALLOWED_DAYS = [7, 30, 90];

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!profile) {
    return NextResponse.json({ error: "No profile yet" }, { status: 404 });
  }

  const daysParam = Number(request.nextUrl.searchParams.get("days") ?? 30);
  const days = ALLOWED_DAYS.includes(daysParam) ? daysParam : 30;

  const insights = await getInsights(profile.id, days);

  return NextResponse.json({ insights });
}
