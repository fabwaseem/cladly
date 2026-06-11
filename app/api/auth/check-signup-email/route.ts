import { NextResponse } from "next/server";
import { z } from "zod";

import { isAllowedTrackingOrigin } from "@/lib/analytics/guard";
import { checkSignUpEmail } from "@/lib/auth/check-signup-email";
import { rateLimitByIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  email: z.email(),
});

export async function POST(request: Request) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "check-signup-email", 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { available: false, reason: "email" as const },
      { status: 400 },
    );
  }

  const result = await checkSignUpEmail(parsed.data.email);
  return NextResponse.json(result);
}
