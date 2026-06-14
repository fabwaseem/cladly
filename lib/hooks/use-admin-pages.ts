"use client";

import { useQuery } from "@tanstack/react-query";

import {
  fetchAdminPage,
  fetchAdminPageAnalytics,
  fetchAdminPages,
  type AdminPagesQuery,
} from "@/lib/api/admin-pages-client";

export const ADMIN_PAGES_QUERY_KEY = ["admin", "pages"] as const;

export function useAdminPages(query: AdminPagesQuery) {
  return useQuery({
    queryKey: [...ADMIN_PAGES_QUERY_KEY, query],
    queryFn: () => fetchAdminPages(query),
    staleTime: 30_000,
  });
}

export function useAdminPage(pageId: string) {
  return useQuery({
    queryKey: ["admin", "page", pageId],
    queryFn: () => fetchAdminPage(pageId),
    staleTime: 30_000,
  });
}

export function useAdminPageAnalytics(pageId: string, days: number) {
  return useQuery({
    queryKey: ["admin", "page", pageId, "analytics", days],
    queryFn: () => fetchAdminPageAnalytics(pageId, days),
    staleTime: 60_000,
  });
}
