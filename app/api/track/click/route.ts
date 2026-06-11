import { NextResponse, type NextRequest } from "next/server";
import { after } from "next/server";
import { z } from "zod";

import { buildRequestContext } from "@/lib/request";
import { recordLinkClick } from "@/lib/services/views";

const clickSchema = z.object({
  linkId: z.string().trim().min(1).max(64),
});

/** Public endpoint — called via sendBeacon from bio pages. */
export async function POST(request: NextRequest) {
  const parsed = clickSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const context = buildRequestContext(request.headers);

  after(() => {
    recordLinkClick(parsed.data.linkId, context).catch(() => {
      // Tracking must never break the visitor experience.
    });
  });

  return NextResponse.json({ ok: true });
}
