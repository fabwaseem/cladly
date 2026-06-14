import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminPageAnalytics } from "@/lib/services/admin-page-analytics";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;
  const days = Number(new URL(request.url).searchParams.get("days") ?? 30);

  try {
    const analytics = await getAdminPageAnalytics(id, days);
    return NextResponse.json(analytics);
  } catch {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }
}
