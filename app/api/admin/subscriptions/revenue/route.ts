import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminRevenueStats } from "@/lib/billing/paddle-admin";

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const rangeDays = Number(new URL(request.url).searchParams.get("range") ?? 30);
  const normalized = [7, 30, 90].includes(rangeDays) ? rangeDays : 30;

  const stats = await getAdminRevenueStats(normalized);
  return NextResponse.json(stats);
}
