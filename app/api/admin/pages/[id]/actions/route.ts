import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { executeAdminPageAction } from "@/lib/services/admin-page-actions";

const actionSchema = z.object({
  action: z.enum([
    "disable",
    "enable",
    "feature",
    "unfeature",
    "clone",
    "delete",
  ]),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  try {
    const { id } = await context.params;
    const body = actionSchema.parse(await request.json());
    const result = await executeAdminPageAction(id, body.action);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
