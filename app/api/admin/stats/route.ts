import { NextResponse } from "next/server";

import type { AdminStatsRange } from "@/lib/admin/types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { getPlatformStats } from "@/lib/services/platform-stats";

const VALID_RANGES = new Set<AdminStatsRange>([7, 30, 90]);

function parseRange(value: string | null): AdminStatsRange {
  const parsed = Number.parseInt(value ?? "30", 10);
  if (VALID_RANGES.has(parsed as AdminStatsRange)) {
    return parsed as AdminStatsRange;
  }
  return 30;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const rangeDays = parseRange(searchParams.get("range"));

  const stats = await getPlatformStats(rangeDays);

  return NextResponse.json(stats);
}
