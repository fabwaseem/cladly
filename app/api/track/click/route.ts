import { NextResponse, type NextRequest } from "next/server";
import { after } from "next/server";
import { z } from "zod";

import {
  isAllowedTrackingOrigin,
  verifyTrackingToken,
} from "@/lib/analytics/guard";
import { rateLimitByIp } from "@/lib/rate-limit";
import { buildRequestContext } from "@/lib/request";
import { recordLinkClick } from "@/lib/services/views";

const clickSchema = z.object({
  linkId: z.string().trim().min(1).max(64),
  username: z.string().trim().min(1).max(64),
  token: z.string().min(1).max(256),
});

/** Public endpoint — called via sendBeacon from bio pages. */
export async function POST(request: NextRequest) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "track-click", 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = clickSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { linkId, username, token } = parsed.data;

  if (!verifyTrackingToken(token, username)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const context = buildRequestContext(request.headers);

  after(() => {
    recordLinkClick(linkId, username, context).catch(() => {
      // Tracking must never break the visitor experience.
    });
  });

  return NextResponse.json({ ok: true });
}
