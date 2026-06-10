"use client";

import { useSession } from "@/lib/auth-client";

export function useAuth() {
  const { data: session, isPending, error, refetch } = useSession();

  return {
    session,
    user: session?.user ?? null,
    isLoggedIn: Boolean(session),
    isPending,
    error,
    refetch,
  };
}

export function useUser() {
  const { user } = useAuth();
  return user;
}

export function useIsLoggedIn() {
  const { isLoggedIn, isPending } = useAuth();
  return { isLoggedIn, isPending };
}
