import "server-only";

import type { UserStatus } from "@/generated/prisma/client";
import { pauseUserBilling } from "@/lib/billing/pause-user-billing";
import { prisma } from "@/lib/prisma";

export type BanUserInput = {
  banReason?: string;
  banExpiresIn?: number;
};

function banExpiresFromSeconds(seconds?: number): Date | null {
  if (!seconds) return null;
  return new Date(Date.now() + seconds * 1000);
}

export async function revokeAllUserSessions(userId: string) {
  await prisma.session.deleteMany({ where: { userId } });
}

export async function unpublishUserProfiles(userId: string) {
  await prisma.profile.updateMany({
    where: { userId, published: true },
    data: { published: false },
  });
}

export async function banUserRecord(userId: string, input: BanUserInput = {}) {
  const now = new Date();

  await prisma.user.update({
    where: { id: userId },
    data: {
      status: "banned",
      banned: true,
      bannedAt: now,
      deletedAt: null,
      banReason: input.banReason ?? "Banned by admin",
      banExpires: banExpiresFromSeconds(input.banExpiresIn),
    },
  });

  await revokeAllUserSessions(userId);
}

export async function unbanUserRecord(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      status: "active",
      banned: false,
      bannedAt: null,
      banReason: null,
      banExpires: null,
    },
  });
}

export async function softDeleteUser(userId: string) {
  const now = new Date();

  await pauseUserBilling(userId);
  await unpublishUserProfiles(userId);
  await revokeAllUserSessions(userId);

  await prisma.user.update({
    where: { id: userId },
    data: {
      status: "deleted",
      banned: false,
      deletedAt: now,
      bannedAt: null,
      banReason: null,
      banExpires: null,
    },
  });
}

export async function reactivateUser(userId: string, name?: string) {
  await prisma.user.update({
    where: { id: userId, status: "deleted" },
    data: {
      status: "active",
      deletedAt: null,
      ...(name?.trim() ? { name: name.trim() } : {}),
    },
  });
}

export async function findUserByEmailInsensitive(email: string) {
  return prisma.user.findFirst({
    where: {
      email: { equals: email.trim(), mode: "insensitive" },
    },
  });
}

export function isUserRestricted(status: UserStatus) {
  return status === "banned" || status === "deleted";
}

export async function clearExpiredBan(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      status: "active",
      banned: false,
      bannedAt: null,
      banReason: null,
      banExpires: null,
    },
  });
}
