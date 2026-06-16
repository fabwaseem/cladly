"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchAdminAiUsage } from "@/lib/api/admin-client";
import type { AdminAiUsageRange } from "@/lib/admin/ai-usage-types";

export const ADMIN_AI_USAGE_QUERY_KEY = ["admin", "ai-usage"] as const;

export function useAdminAiUsage(range: AdminAiUsageRange) {
  return useQuery({
    queryKey: [...ADMIN_AI_USAGE_QUERY_KEY, range],
    queryFn: () => fetchAdminAiUsage(range),
    staleTime: 60_000,
  });
}
