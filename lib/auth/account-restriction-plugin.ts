import type { BetterAuthPlugin } from "better-auth";
import { APIError } from "better-auth/api";

import { prisma } from "@/lib/prisma";
import { clearExpiredBan } from "@/lib/services/user-lifecycle";

export function accountRestrictionPlugin(): BetterAuthPlugin {
  return {
    id: "account-restriction",
    init() {
      return {
        options: {
          databaseHooks: {
            session: {
              create: {
                async before(session) {
                  const user = await prisma.user.findUnique({
                    where: { id: session.userId },
                    select: {
                      status: true,
                      banExpires: true,
                      banReason: true,
                    },
                  });

                  if (!user || user.status !== "banned") return;

                  if (
                    user.banExpires &&
                    new Date(user.banExpires).getTime() < Date.now()
                  ) {
                    await clearExpiredBan(session.userId);
                    return;
                  }

                  const banExpiresIso = user.banExpires?.toISOString() ?? null;

                  if (banExpiresIso) {
                    throw APIError.from("FORBIDDEN", {
                      code: "SUSPENDED_USER",
                      message: banExpiresIso,
                    });
                  }

                  throw APIError.from("FORBIDDEN", {
                    code: "BANNED_USER",
                    message:
                      user.banReason?.trim() ||
                      "Your account has been permanently banned.",
                  });
                },
              },
            },
          },
        },
      };
    },
  };
}
