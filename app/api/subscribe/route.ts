import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { isAllowedTrackingOrigin } from "@/lib/analytics/guard";
import { rateLimitByIp } from "@/lib/rate-limit";
import { buildRequestContext } from "@/lib/request";
import { addSubscriber } from "@/lib/services/views";

const subscribeSchema = z.object({
  username: z.string().trim().min(1).max(50),
  email: z.string().trim().email("Enter a valid email").max(320),
  name: z.string().trim().max(100).optional(),
});

/** Public endpoint — bio page subscribe form. */
export async function POST(request: NextRequest) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "subscribe", 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = subscribeSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const context = buildRequestContext(request.headers);
  const { username, email, name } = parsed.data;

  const result = await addSubscriber(username, { email, name }, context);

  if (!result.ok) {
    return NextResponse.json(
      { error: "Subscriptions are not available for this page" },
      { status: result.reason === "not_found" ? 404 : 403 },
    );
  }

  return NextResponse.json({
    ok: true,
    alreadySubscribed: result.alreadySubscribed,
  });
}
