import "server-only";

import { prisma } from "@/lib/prisma";

export type SignUpEmailCheck =
  | { available: true }
  | { available: false; reason: "google" | "email" };

export async function checkSignUpEmail(email: string): Promise<SignUpEmailCheck> {
  const normalized = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalized },
    select: {
      accounts: { select: { providerId: true } },
    },
  });

  if (!user) {
    return { available: true };
  }

  const providers = user.accounts.map((account) => account.providerId);
  const hasGoogle = providers.includes("google");
  const hasCredential = providers.includes("credential");

  if (hasGoogle && !hasCredential) {
    return { available: false, reason: "google" };
  }

  return { available: false, reason: "email" };
}
