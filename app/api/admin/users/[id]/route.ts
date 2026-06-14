import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminUserDetail } from "@/lib/services/admin-users";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { id } = await context.params;
  const user = await getAdminUserDetail(id);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}
