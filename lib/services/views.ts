import "server-only";

import { parseDeviceType, parseReferrerHost } from "@/lib/analytics/track";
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
  linkId: string,
  username: string,
  request: RequestContext,
) {
  const link = await prisma.link.findUnique({
    where: { id: linkId },
    select: {
      id: true,
      title: true,
      platform: true,
      url: true,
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

  if (!link || !link.enabled || !link.profile.published) {
    return;
  }

  // The token was issued for a specific profile — the link must belong to it.
  if (link.profile.username !== username.toLowerCase()) {
    return;
  }

  if (
    request.ipAddress &&
    link.profile.user.lastLoginIp &&
    request.ipAddress === link.profile.user.lastLoginIp
  ) {
    return;
  }

  if (request.ipAddress) {
    const recent = await prisma.linkClick.findFirst({
      where: {
        linkId: link.id,
        ipAddress: request.ipAddress,
        createdAt: { gte: new Date(Date.now() - CLICK_DEDUP_WINDOW_MS) },
      },
      select: { id: true },
    });
    if (recent) return;
  }

  await prisma.linkClick.create({
    data: {
      profileId: link.profile.id,
      linkId: link.id,
      linkTitle: link.title,
      linkPlatform: link.platform,
      linkUrl: link.url,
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
    select: { id: true, collectEmails: true },
  });

  if (!profile) return { ok: false, reason: "not_found" };
  if (!profile.collectEmails) return { ok: false, reason: "disabled" };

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
