import { NextResponse, type NextRequest } from "next/server";

import { isAllowedTrackingOrigin } from "@/lib/analytics/guard";
import { rateLimitByIp } from "@/lib/rate-limit";
import { buildRequestContext } from "@/lib/request";
import { addContactSubmission } from "@/lib/services/views";
import { contactSubmissionSchema } from "@/lib/validations/blocks";

/** Public endpoint — bio page contact form. */
export async function POST(request: NextRequest) {
  if (!isAllowedTrackingOrigin(request.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!rateLimitByIp(request.headers, "contact", 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = contactSubmissionSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  // Honeypot tripped — pretend success so bots learn nothing.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const context = buildRequestContext(request.headers);
  const { username, blockId, name, email, phone, message } = parsed.data;

  const result = await addContactSubmission(
    username,
    blockId,
    { name, email, phone, message },
    context,
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: "This contact form is not available" },
      { status: result.reason === "not_found" ? 404 : 403 },
    );
  }

  return NextResponse.json({ ok: true });
}
