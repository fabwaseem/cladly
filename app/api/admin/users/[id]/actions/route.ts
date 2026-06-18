import { NextResponse } from "next/server";
import { z } from "zod";

import type { AdminUserAction } from "@/lib/admin/user-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { executeAdminUserAction } from "@/lib/services/admin-user-actions";

const actionSchema = z.object({
  action: z.enum([
    "ban",
    "unban",
    "suspend",
    "verify",
    "reset_password",
    "delete",
    "revoke_sessions",
    "transfer",
    "adjust_ai_credits",
  ]),
  banReason: z.string().optional(),
  banExpiresIn: z.number().optional(),
  newPassword: z.string().optional(),
  targetUserId: z.string().optional(),
  creditDelta: z.number().int().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { session, response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const { id } = await context.params;
    const body = actionSchema.parse(await request.json());

    const result = await executeAdminUserAction(
      request,
      session.user.id,
      id,
      body.action as AdminUserAction,
      {
        banReason: body.banReason,
        banExpiresIn: body.banExpiresIn,
        newPassword: body.newPassword,
        targetUserId: body.targetUserId,
        creditDelta: body.creditDelta,
      },
    );

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
