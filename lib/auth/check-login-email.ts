import "server-only";

import { prisma } from "@/lib/prisma";

export type LoginEmailCheck =
  | { ok: true }
  | { ok: false; reason: "not_found" };

export async function checkLoginEmail(email: string): Promise<LoginEmailCheck> {
  const normalized = email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      email: { equals: normalized, mode: "insensitive" },
    },
    select: { status: true },
  });

  if (!user) {
    return { ok: false, reason: "not_found" };
  }

  return { ok: true };
}
