"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchAdminStats } from "@/lib/api/admin-client";
import type { AdminStatsRange } from "@/lib/admin/types";

export const ADMIN_STATS_QUERY_KEY = ["admin", "stats"] as const;

export function useAdminStats(range: AdminStatsRange) {
  return useQuery({
    queryKey: [...ADMIN_STATS_QUERY_KEY, range],
    queryFn: () => fetchAdminStats(range),
    staleTime: 60_000,
  });
}
