import "server-only";

import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth-utils";

export function isAdminUser(user: { role?: string | null } | null | undefined): boolean {
  return user?.role === "admin";
}

export async function requireAdmin(redirectTo = "/dashboard") {
  const session = await getSession();

  if (!session || !isAdminUser(session.user)) {
    redirect(redirectTo);
  }

  return session;
}
