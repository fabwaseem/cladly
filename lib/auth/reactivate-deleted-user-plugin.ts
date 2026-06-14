import type { BetterAuthPlugin } from "better-auth";

import { prisma } from "@/lib/prisma";

export function reactivateDeletedUserPlugin(): BetterAuthPlugin {
  return {
    id: "reactivate-deleted-user",
    init() {
      return {
        options: {
          databaseHooks: {
            session: {
              create: {
                async before(session) {
                  const user = await prisma.user.findUnique({
                    where: { id: session.userId },
                    select: { status: true },
                  });

                  if (user?.status !== "deleted") return;

                  await prisma.user.update({
                    where: { id: session.userId },
                    data: {
                      status: "active",
                      deletedAt: null,
                    },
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
