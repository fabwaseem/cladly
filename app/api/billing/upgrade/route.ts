import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { requireApiSession } from "@/lib/api/auth-guard";
import { isBillingEnabled } from "@/lib/billing/config";
import { isPaddleConfigured } from "@/lib/billing/paddle";
import { changeSubscriptionPlan } from "@/lib/billing/subscription-upgrade";

const BodySchema = z.object({
  plan: z.enum(["pro", "business"]),
});

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  if (!isBillingEnabled()) {
    return NextResponse.json(
      { error: "Billing is not enabled during beta." },
      { status: 403 },
    );
  }

  if (!isPaddleConfigured()) {
    return NextResponse.json(
      { error: "Paddle is not configured." },
      { status: 503 },
    );
  }

  const parsed = BodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  try {
    const result = await changeSubscriptionPlan(session.user.id, parsed.data.plan);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upgrade failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
