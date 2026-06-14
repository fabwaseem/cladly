import "server-only";

import { prisma } from "@/lib/prisma";

export type UserAuthMethods = {
  hasPassword: boolean;
  hasGoogle: boolean;
  googleOnly: boolean;
};

export async function getUserAuthMethods(userId: string): Promise<UserAuthMethods> {
  const accounts = await prisma.account.findMany({
    where: { userId },
    select: { providerId: true },
  });

  const providers = accounts.map((account) => account.providerId);
  const hasGoogle = providers.includes("google");
  const hasPassword = providers.includes("credential");

  return {
    hasPassword,
    hasGoogle,
    googleOnly: hasGoogle && !hasPassword,
  };
}
