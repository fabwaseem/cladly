import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminPageById } from "@/lib/services/admin-pages";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;
  const page = await getAdminPageById(id);

  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json(page);
}
