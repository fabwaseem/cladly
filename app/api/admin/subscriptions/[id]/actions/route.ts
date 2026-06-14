import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { executeAdminSubscriptionAction } from "@/lib/services/admin-subscription-actions";

const actionSchema = z.object({
  action: z.enum([
    "change_plan",
    "grant_comp",
    "cancel",
    "reactivate",
    "extend_trial",
    "sync",
    "refund",
  ]),
  plan: z.enum(["pro", "business", "free"]).optional(),
  compPlan: z.enum(["free", "pro", "business"]).optional(),
  immediate: z.boolean().optional(),
  trialDays: z.number().optional(),
  paymentIntentId: z.string().optional(),
  chargeId: z.string().optional(),
  refundAmount: z.number().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const { id } = await context.params;
    const body = actionSchema.parse(await request.json());
    const result = await executeAdminSubscriptionAction(id, body.action, body);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
