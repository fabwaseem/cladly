"use client";

import { useQuery } from "@tanstack/react-query";

import {
  fetchAdminCoupons,
  fetchAdminRevenue,
  fetchAdminSubscriptions,
  type AdminSubscriptionsQuery,
} from "@/lib/api/admin-subscriptions-client";

export const ADMIN_SUBSCRIPTIONS_QUERY_KEY = ["admin", "subscriptions"] as const;

export function useAdminSubscriptions(query: AdminSubscriptionsQuery) {
  return useQuery({
    queryKey: [...ADMIN_SUBSCRIPTIONS_QUERY_KEY, query],
    queryFn: () => fetchAdminSubscriptions(query),
    staleTime: 30_000,
  });
}

export function useAdminRevenue(rangeDays: number) {
  return useQuery({
    queryKey: ["admin", "revenue", rangeDays],
    queryFn: () => fetchAdminRevenue(rangeDays),
    staleTime: 60_000,
  });
}

export function useAdminCoupons() {
  return useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: fetchAdminCoupons,
    staleTime: 60_000,
  });
}
