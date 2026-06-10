import "server-only";

import { prisma } from "@/lib/prisma";
import type { RequestContext } from "@/lib/request";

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

  await prisma.$transaction([
    prisma.profileView.create({
      data: {
        profileId,
        ipAddress: request.ipAddress,
        userAgent: request.userAgent,
        referrer: request.referrer,
      },
    }),
    prisma.profile.update({
      where: { id: profileId },
      data: { views: { increment: 1 } },
    }),
  ]);
}
