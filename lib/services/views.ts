import "server-only";

import { parseDeviceType, parseReferrerHost } from "@/lib/analytics/track";
import { isBillingEnabled } from "@/lib/billing/config";
import {
  checkFeatureAccess,
  getProfileOwnerTier,
  isMonthlyViewQuotaExceeded,
} from "@/lib/billing/access";
import { prisma } from "@/lib/prisma";
import type { RequestContext } from "@/lib/request";

/** One counted view per IP per profile within this window. */
const VIEW_DEDUP_WINDOW_MS = 30 * 60 * 1000;
/** One counted click per IP per link within this window. */
const CLICK_DEDUP_WINDOW_MS = 60 * 1000;

function ownHost(): string | null {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl) return null;
  try {
    return new URL(appUrl).hostname;
  } catch {
    return null;
  }
}

export async function recordProfileView(
  profileId: string,
  ownerLastLoginIp: string | null,
  request: RequestContext,
) {
  if (isBillingEnabled()) {
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
      select: { userId: true },
    });

    if (profile && (await isMonthlyViewQuotaExceeded(profile.userId))) {
      return;
    }
  }

  if (
    request.ipAddress &&
    ownerLastLoginIp &&
    request.ipAddress === ownerLastLoginIp
  ) {
    return;
  }

  if (request.ipAddress) {
    const recent = await prisma.profileView.findFirst({
      where: {
        profileId,
        ipAddress: request.ipAddress,
        createdAt: { gte: new Date(Date.now() - VIEW_DEDUP_WINDOW_MS) },
      },
      select: { id: true },
    });
    if (recent) return;
  }

  await prisma.$transaction([
    prisma.profileView.create({
      data: {
        profileId,
        ipAddress: request.ipAddress,
        userAgent: request.userAgent,
        referrer: request.referrer,
        referrerHost: parseReferrerHost(request.referrer, ownHost()),
        country: request.country,
        deviceType: parseDeviceType(request.userAgent),
      },
    }),
    prisma.profile.update({
      where: { id: profileId },
      data: { views: { increment: 1 } },
    }),
  ]);
}

export async function recordLinkClick(
  blockId: string,
  username: string,
  clickedUrl: string | null,
  request: RequestContext,
) {
  const block = await prisma.block.findUnique({
    where: { id: blockId },
    select: {
      id: true,
      type: true,
      config: true,
      enabled: true,
      profile: {
        select: {
          id: true,
          username: true,
          published: true,
          user: { select: { lastLoginIp: true } },
        },
      },
    },
  });

  if (!block || !block.enabled || !block.profile.published) {
    return;
  }

  // The token was issued for a specific profile — the block must belong to it.
  if (block.profile.username !== username.toLowerCase()) {
    return;
  }

  if (
    request.ipAddress &&
    block.profile.user.lastLoginIp &&
    request.ipAddress === block.profile.user.lastLoginIp
  ) {
    return;
  }

  if (request.ipAddress) {
    const recent = await prisma.linkClick.findFirst({
      where: {
        blockId: block.id,
        ipAddress: request.ipAddress,
        createdAt: { gte: new Date(Date.now() - CLICK_DEDUP_WINDOW_MS) },
      },
      select: { id: true },
    });
    if (recent) return;
  }

  const config = (block.config ?? {}) as Record<string, unknown>;
  const title =
    typeof config.title === "string" && config.title
      ? config.title
      : typeof config.label === "string" && config.label
        ? config.label
        : block.type;
  const platform =
    typeof config.platform === "string" ? config.platform : block.type;
  const url =
    clickedUrl ??
    (typeof config.url === "string"
      ? config.url
      : typeof config.buyUrl === "string"
        ? config.buyUrl
        : "");

  await prisma.linkClick.create({
    data: {
      profileId: block.profile.id,
      blockId: block.id,
      linkTitle: title,
      linkPlatform: platform,
      linkUrl: url,
      ipAddress: request.ipAddress,
      userAgent: request.userAgent,
      referrerHost: parseReferrerHost(request.referrer, ownHost()),
      country: request.country,
      deviceType: parseDeviceType(request.userAgent),
    },
  });
}

export async function addSubscriber(
  username: string,
  input: { email: string; name?: string | null },
  request: RequestContext,
): Promise<
  | { ok: true; alreadySubscribed: boolean }
  | { ok: false; reason: "not_found" | "disabled" }
> {
  const profile = await prisma.profile.findFirst({
    where: { username: username.toLowerCase(), published: true },
    select: {
      id: true,
      userId: true,
      blocks: {
        where: { type: "newsletter", enabled: true },
        select: { id: true },
        take: 1,
      },
    },
  });

  if (!profile) return { ok: false, reason: "not_found" };
  if (profile.blocks.length === 0) return { ok: false, reason: "disabled" };

  if (isBillingEnabled()) {
    const tier = await getProfileOwnerTier(profile.id);
    if (!checkFeatureAccess(tier, "newsletterBlock")) {
      return { ok: false, reason: "disabled" };
    }
  }

  const email = input.email.trim().toLowerCase();

  const existing = await prisma.subscriber.findUnique({
    where: { profileId_email: { profileId: profile.id, email } },
    select: { id: true },
  });

  if (existing) {
    return { ok: true, alreadySubscribed: true };
  }

  await prisma.subscriber.create({
    data: {
      profileId: profile.id,
      email,
      name: input.name?.trim() || null,
      source: parseReferrerHost(request.referrer, ownHost()),
      country: request.country,
    },
  });

  return { ok: true, alreadySubscribed: false };
}

export async function addContactSubmission(
  username: string,
  blockId: string,
  input: {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    message: string;
  },
  request: RequestContext,
): Promise<{ ok: true } | { ok: false; reason: "not_found" | "disabled" }> {
  const block = await prisma.block.findUnique({
    where: { id: blockId },
    select: {
      id: true,
      type: true,
      enabled: true,
      profile: { select: { id: true, username: true, published: true } },
    },
  });

  if (
    !block ||
    block.type !== "contact" ||
    block.profile.username !== username.toLowerCase() ||
    !block.profile.published
  ) {
    return { ok: false, reason: "not_found" };
  }

  if (!block.enabled) {
    return { ok: false, reason: "disabled" };
  }

  if (isBillingEnabled()) {
    const tier = await getProfileOwnerTier(block.profile.id);
    if (!checkFeatureAccess(tier, "contactBlock")) {
      return { ok: false, reason: "disabled" };
    }
  }

  await prisma.contactSubmission.create({
    data: {
      profileId: block.profile.id,
      blockId: block.id,
      name: input.name?.trim() || null,
      email: input.email?.trim().toLowerCase() || null,
      phone: input.phone?.trim() || null,
      message: input.message.trim(),
      country: request.country,
    },
  });

  return { ok: true };
}
