import { NextResponse } from "next/server";

import type { AdminAiUsageRange } from "@/lib/admin/ai-usage-types";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { getAdminAiUsageStats } from "@/lib/services/admin-ai-usage";

const VALID_RANGES = new Set<AdminAiUsageRange>([7, 30, 90]);

function parseRange(value: string | null): AdminAiUsageRange {
  const parsed = Number.parseInt(value ?? "30", 10);
  if (VALID_RANGES.has(parsed as AdminAiUsageRange)) {
    return parsed as AdminAiUsageRange;
  }
  return 30;
}

export async function GET(request: Request) {
  const { response } = await requireAdminApi(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const rangeDays = parseRange(searchParams.get("range"));

  const stats = await getAdminAiUsageStats(rangeDays);

  return NextResponse.json(stats);
}
