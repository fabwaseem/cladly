import "server-only";

import { prisma } from "@/lib/prisma";

export async function updateUserLastLoginIp(userId: string, ipAddress: string) {
  const ip = ipAddress.trim();
  if (!ip) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { lastLoginIp: ip },
  });
}
