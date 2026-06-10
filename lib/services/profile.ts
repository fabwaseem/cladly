import "server-only";

import { prisma } from "@/lib/prisma";

export async function getProfileForUser(userId: string) {
  return prisma.profile.findUnique({
    where: { userId },
    include: {
      links: { orderBy: { position: "asc" } },
    },
  });
}

export async function getPublishedProfile(username: string) {
  return prisma.profile.findFirst({
    where: { username: username.toLowerCase(), published: true },
    include: {
      user: { select: { lastLoginIp: true } },
      links: {
        where: { enabled: true },
        orderBy: { position: "asc" },
      },
    },
  });
}

export async function isUsernameTaken(username: string, excludeUserId?: string) {
  const existing = await prisma.profile.findUnique({
    where: { username: username.toLowerCase() },
    select: { userId: true },
  });

  if (!existing) return false;
  return existing.userId !== excludeUserId;
}
