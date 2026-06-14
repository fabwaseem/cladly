import "server-only";

import { redirect } from "next/navigation";

import { isVerifiedAdmin } from "@/lib/admin/admin-access";
import { getSession } from "@/lib/auth-utils";

export function isAdminUser(user: { role?: string | null } | null | undefined): boolean {
  return user?.role === "admin";
}

export async function requireAdmin(redirectTo = "/dashboard") {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const allowed = await isVerifiedAdmin(session.user.id);

  if (!allowed) {
    redirect(redirectTo);
  }

  return session;
}
