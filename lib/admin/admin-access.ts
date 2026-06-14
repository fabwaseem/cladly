import "server-only";

import { prisma } from "@/lib/prisma";

import { isAdminUser } from "./require-admin";

export async function getVerifiedAdminUser(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, status: true },
  });
}

export async function isVerifiedAdmin(userId: string) {
  const user = await getVerifiedAdminUser(userId);
  return Boolean(user && user.status === "active" && isAdminUser(user));
}

const MODIFIABLE_ADMIN_ACTIONS = new Set([
  "ban",
  "suspend",
  "delete",
  "reset_password",
  "revoke_sessions",
  "transfer",
]);

export async function assertAdminCanModifyUser(userId: string, action: string) {
  if (!MODIFIABLE_ADMIN_ACTIONS.has(action)) {
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (user?.role === "admin") {
    throw new Error("This action cannot be performed on an admin account.");
  }
}
