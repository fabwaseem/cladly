import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";

export const getProfileForUser = cache(async (userId: string) => {
  return prisma.profile.findUnique({
    where: { userId },
    include: {
      links: { orderBy: { position: "asc" } },
    },
  });
});

export const getPublishedProfile = cache(async (username: string) => {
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
});

export async function isUsernameTaken(username: string, excludeUserId?: string) {
  const existing = await prisma.profile.findUnique({
    where: { username: username.toLowerCase() },
    select: { userId: true },
  });

  if (!existing) return false;
  return existing.userId !== excludeUserId;
}
