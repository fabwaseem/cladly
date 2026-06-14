import { NextResponse } from "next/server";
import { z } from "zod";

import type { AdminBulkAction } from "@/lib/admin/user-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { executeAdminBulkAction } from "@/lib/services/admin-user-actions";

const bulkSchema = z.object({
  action: z.enum(["delete", "ban", "verify", "email"]),
  userIds: z.array(z.string()).min(1),
  banReason: z.string().optional(),
  emailSubject: z.string().optional(),
  emailBody: z.string().optional(),
});

export async function POST(request: Request) {
  const { session, response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const body = bulkSchema.parse(await request.json());

    const result = await executeAdminBulkAction(
      request,
      session.user.id,
      body.userIds,
      body.action as AdminBulkAction,
      {
        banReason: body.banReason,
        emailSubject: body.emailSubject,
        emailBody: body.emailBody,
      },
    );

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bulk action failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
