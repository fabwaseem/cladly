import "server-only";

import type { InsightsDto } from "@/lib/analytics/types";
import type { AdminPageAnalytics } from "@/lib/admin/page-types";
import { PLATFORMS } from "@/lib/links/platforms";
import { getInsights } from "@/lib/services/analytics";
import { prisma } from "@/lib/prisma";

const SOCIAL_PLATFORM_IDS = new Set(
  PLATFORMS.filter((platform) => platform.category === "social").map(
    (platform) => platform.id,
  ),
);

export async function getAdminPageAnalytics(
  profileId: string,
  days: number,
): Promise<AdminPageAnalytics> {
  const normalizedDays = [7, 30, 90, 365].includes(days) ? days : 30;
  const insights: InsightsDto = await getInsights(profileId, normalizedDays);
  const since = new Date(Date.now() - normalizedDays * 86_400_000);

  const platformRows = await prisma.linkClick.groupBy({
    by: ["linkPlatform"],
    where: {
      profileId,
      createdAt: { gte: since },
      linkPlatform: { in: [...SOCIAL_PLATFORM_IDS] },
    },
    _count: { _all: true },
  });

  const totalSocialClicks = platformRows.reduce(
    (sum, row) => sum + row._count._all,
    0,
  );

  const socialClicks = platformRows
    .map((row) => ({
      platform: row.linkPlatform,
      clicks: row._count._all,
      share:
        totalSocialClicks === 0
          ? 0
          : Math.round((row._count._all / totalSocialClicks) * 100),
    }))
    .sort((a, b) => b.clicks - a.clicks);

  return {
    ...insights,
    socialClicks,
    totalSocialClicks,
  };
}
