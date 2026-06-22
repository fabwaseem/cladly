import { NextResponse } from "next/server";
import { z } from "zod";

import { isAllowedTrackingOrigin } from "@/lib/analytics/guard";
import { checkSignUpUsername } from "@/lib/auth/check-signup-username";
import { rateLimitByIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  username: z.string().trim().min(1),
});

export async function POST(request: Request) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "check-signup-username", 20, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { available: false, reason: "Invalid username", suggestions: [] },
      { status: 400 },
    );
  }

  const result = await checkSignUpUsername(parsed.data.username);
  return NextResponse.json(result);
}
