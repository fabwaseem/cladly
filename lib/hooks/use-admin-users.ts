"use client";

import { useQuery } from "@tanstack/react-query";

import {
  fetchAdminUser,
  fetchAdminUsers,
  type AdminUsersQuery,
} from "@/lib/api/admin-users-client";

export const ADMIN_USERS_QUERY_KEY = ["admin", "users"] as const;

export function useAdminUsers(query: AdminUsersQuery) {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, query],
    queryFn: () => fetchAdminUsers(query),
    staleTime: 30_000,
  });
}

export function useAdminUser(userId: string) {
  return useQuery({
    queryKey: ["admin", "user", userId],
    queryFn: () => fetchAdminUser(userId),
    staleTime: 30_000,
  });
}
