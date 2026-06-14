"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchAuthMethods } from "@/lib/api/account-client";

export const AUTH_METHODS_QUERY_KEY = ["account", "auth-methods"] as const;

export function useAuthMethods() {
  return useQuery({
    queryKey: AUTH_METHODS_QUERY_KEY,
    queryFn: fetchAuthMethods,
    staleTime: 60_000,
  });
}
