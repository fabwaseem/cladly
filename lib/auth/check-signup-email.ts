import "server-only";

import { prisma } from "@/lib/prisma";

export type SignUpEmailCheck =
  | { available: true; reactivate?: boolean }
  | { available: false; reason: "google" | "email" };

export async function checkSignUpEmail(email: string): Promise<SignUpEmailCheck> {
  const normalized = email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: {
      email: { equals: normalized, mode: "insensitive" },
    },
    select: {
      status: true,
      accounts: { select: { providerId: true } },
    },
  });

  if (!user) {
    return { available: true };
  }

  if (user.status === "deleted") {
    return { available: true, reactivate: true };
  }

  const providers = user.accounts.map((account) => account.providerId);
  const hasGoogle = providers.includes("google");
  const hasCredential = providers.includes("credential");

  if (hasGoogle && !hasCredential) {
    return { available: false, reason: "google" };
  }

  return { available: false, reason: "email" };
}
