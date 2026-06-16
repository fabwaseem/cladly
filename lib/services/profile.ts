import "server-only";

import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const profileWithBlocksInclude = {
  blocks: { orderBy: { position: "asc" as const } },
} satisfies Prisma.ProfileInclude;

export type ProfileWithBlocks = Prisma.ProfileGetPayload<{
  include: typeof profileWithBlocksInclude;
}>;

export const profileSummarySelect = {
  id: true,
  userId: true,
  username: true,
  displayName: true,
  profileType: true,
  bio: true,
  avatarUrl: true,
  profession: true,
  professionOther: true,
  skinId: true,
  published: true,
  adminDisabled: true,
  views: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProfileSelect;

export type ProfileSummary = Prisma.ProfileGetPayload<{
  select: typeof profileSummarySelect;
}>;

/** First profile for the user (legacy dashboard default). */
export const getProfileForUser = cache(async (userId: string) => {
  return prisma.profile.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: profileWithBlocksInclude,
  });
});

export const getProfilesForUser = cache(async (userId: string) => {
  return prisma.profile.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: profileWithBlocksInclude,
  });
});

export async function getProfileByIdForUser(profileId: string, userId: string) {
  return prisma.profile.findFirst({
    where: { id: profileId, userId },
    include: profileWithBlocksInclude,
  });
}

export async function resolveOwnedProfile(
  userId: string,
  profileId?: string | null,
) {
  if (profileId) {
    const profile = await getProfileByIdForUser(profileId, userId);
    if (profile) return profile;
  }

  return getProfileForUser(userId);
}

export const getPublishedProfile = cache(async (username: string) => {
  return prisma.profile.findFirst({
    where: {
      username: username.toLowerCase(),
      published: true,
      adminDisabled: false,
    },
    include: {
      user: { select: { lastLoginIp: true } },
      blocks: {
        where: { enabled: true },
        orderBy: { position: "asc" },
      },
    },
  });
});

export const getProfileByUsername = cache(async (username: string) => {
  return prisma.profile.findFirst({
    where: { username: username.toLowerCase() },
    include: {
      user: { select: { id: true, lastLoginIp: true } },
      blocks: {
        where: { enabled: true },
        orderBy: { position: "asc" },
      },
    },
  });
});

export async function isUsernameTaken(
  username: string,
  excludeProfileId?: string,
) {
  const existing = await prisma.profile.findUnique({
    where: { username: username.toLowerCase() },
    select: { id: true },
  });

  if (!existing) return false;
  return existing.id !== excludeProfileId;
}
