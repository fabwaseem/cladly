import { NextResponse, type NextRequest } from "next/server";
import { after } from "next/server";
import { z } from "zod";

import {
  isAllowedTrackingOrigin,
  verifyTrackingToken,
} from "@/lib/analytics/guard";
import { rateLimitByIp } from "@/lib/rate-limit";
import { buildRequestContext } from "@/lib/request";
import { prisma } from "@/lib/prisma";
import { recordProfileView } from "@/lib/services/views";

const viewSchema = z.object({
  username: z.string().trim().min(1).max(64),
  token: z.string().min(1).max(256),
});

/** Public endpoint — called via sendBeacon when a bio page loads. */
export async function POST(request: NextRequest) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "track-view", 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = viewSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { username, token } = parsed.data;

  if (!verifyTrackingToken(token, username)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const profile = await prisma.profile.findFirst({
    where: {
      username: username.toLowerCase(),
      published: true,
      adminDisabled: false,
    },
    select: {
      id: true,
      user: { select: { lastLoginIp: true } },
    },
  });

  if (!profile) {
    return NextResponse.json({ ok: true });
  }

  const context = buildRequestContext(request.headers);

  after(() => {
    recordProfileView(profile.id, profile.user.lastLoginIp, context).catch(
      () => {
        // Tracking must never break the visitor experience.
      },
    );
  });

  return NextResponse.json({ ok: true });
}
