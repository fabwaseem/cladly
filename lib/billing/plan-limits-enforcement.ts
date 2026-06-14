import "server-only";

import type { BlockingPublishedProfile } from "@/lib/api/types";
import { getUserPlanTier } from "@/lib/billing/access";
import { isBillingEnabled } from "@/lib/billing/config";
import { maxPublishedPagesForTier } from "@/lib/billing/plans";
import { TIER_RANK, type PlanTier } from "@/lib/billing/tiers";
import { prisma } from "@/lib/prisma";

export type { BlockingPublishedProfile } from "@/lib/api/types";

export class PublishLimitError extends Error {
  readonly code = "publish_limit" as const;
  readonly blockingProfiles: BlockingPublishedProfile[];

  constructor(
    message: string,
    blockingProfiles: BlockingPublishedProfile[] = [],
  ) {
    super(message);
    this.name = "PublishLimitError";
    this.blockingProfiles = blockingProfiles;
  }
}
export async function getPrimaryProfileId(
  userId: string,
): Promise<string | null> {
  const profile = await prisma.profile.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  return profile?.id ?? null;
}

/**
 * After a downgrade (or cancel → free), unpublish extra pages.
 * Pro/Launch: unpublish every page except the oldest (first created).
 * Studio: keep up to `maxPages` published (newest extras unpublished).
 */
export async function enforcePublishLimitsForTier(
  userId: string,
  tier: PlanTier,
): Promise<{ unpublishedCount: number }> {
  if (!isBillingEnabled()) {
    return { unpublishedCount: 0 };
  }

  const profiles = await prisma.profile.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, published: true },
  });

  if (profiles.length === 0) {
    return { unpublishedCount: 0 };
  }

  const primaryId = profiles[0].id;
  const maxPublished = maxPublishedPagesForTier(tier);

  if (maxPublished <= 1) {
    const result = await prisma.profile.updateMany({
      where: {
        userId,
        id: { not: primaryId },
        published: true,
      },
      data: { published: false },
    });
    return { unpublishedCount: result.count };
  }

  const publishedProfiles = profiles.filter((profile) => profile.published);
  if (publishedProfiles.length <= maxPublished) {
    return { unpublishedCount: 0 };
  }

  const toUnpublish = publishedProfiles.slice(maxPublished);
  const result = await prisma.profile.updateMany({
    where: {
      userId,
      id: { in: toUnpublish.map((profile) => profile.id) },
    },
    data: { published: false },
  });

  return { unpublishedCount: result.count };
}

export async function enforcePlanLimitsOnTierChange(
  userId: string,
  previousTier: PlanTier,
  newTier: PlanTier,
): Promise<void> {
  if (!isBillingEnabled()) {
    return;
  }

  if (TIER_RANK[newTier] < TIER_RANK[previousTier]) {
    await enforcePublishLimitsForTier(userId, newTier);
    await enforceProfileFeaturesForTier(userId, newTier);
  }
}

async function enforceProfileFeaturesForTier(
  userId: string,
  tier: PlanTier,
): Promise<void> {
  const { checkFeatureAccess } = await import("@/lib/billing/access");
  const { isSkinAllowedForTier } = await import("@/lib/billing/plans");

  const profiles = await prisma.profile.findMany({
    where: { userId },
    select: { id: true, hideBranding: true, skinId: true },
  });

  for (const profile of profiles) {
    const updates: { hideBranding?: boolean; skinId?: string } = {};

    if (profile.hideBranding && !checkFeatureAccess(tier, "hideBranding")) {
      updates.hideBranding = false;
    }

    if (profile.skinId && !isSkinAllowedForTier(profile.skinId, tier)) {
      updates.skinId = "skin.base";
    }

    if (Object.keys(updates).length > 0) {
      await prisma.profile.update({
        where: { id: profile.id },
        data: updates,
      });
    }
  }
}

export async function validateProfilePublish(
  userId: string,
  publishing: boolean,
  excludeProfileId?: string,
): Promise<PublishLimitError | null> {
  if (!publishing || !isBillingEnabled()) {
    return null;
  }

  const tier = await getUserPlanTier(userId);
  const maxPublished = maxPublishedPagesForTier(tier);

  const otherPublished = await prisma.profile.findMany({
    where: {
      userId,
      published: true,
      ...(excludeProfileId ? { id: { not: excludeProfileId } } : {}),
    },
    select: { id: true, displayName: true, username: true },
    orderBy: { createdAt: "asc" },
  });

  if (otherPublished.length >= maxPublished) {
    return new PublishLimitError(
      maxPublished === 1
        ? "Unpublish your other page before publishing this one."
        : `You can only have ${maxPublished} pages published on your plan.`,
      otherPublished.slice(0, otherPublished.length - maxPublished + 1),
    );
  }

  return null;
}

export async function swapPublishProfile(
  userId: string,
  profileId: string,
): Promise<void> {
  const tier = await getUserPlanTier(userId);
  const maxPublished = maxPublishedPagesForTier(tier);

  await prisma.$transaction(async (tx) => {
    const otherPublished = await tx.profile.findMany({
      where: {
        userId,
        published: true,
        id: { not: profileId },
      },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    const excess = otherPublished.length + 1 - maxPublished;
    if (excess > 0) {
      const toUnpublish = otherPublished
        .slice(0, excess)
        .map((profile) => profile.id);
      await tx.profile.updateMany({
        where: { id: { in: toUnpublish } },
        data: { published: false },
      });
    }

    await tx.profile.update({
      where: { id: profileId },
      data: { published: true },
    });
  });
}
