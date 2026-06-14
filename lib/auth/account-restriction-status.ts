import "server-only";

import type { UserStatus } from "@/generated/prisma/client";

export type AccountRestrictionStatus = {
  restricted: boolean;
  type?: "suspended" | "banned";
  banExpires?: string | null;
  banReason?: string | null;
};

export function restrictionTypeFromUser(user: {
  status: UserStatus;
  banExpires: Date | null;
}): AccountRestrictionStatus["type"] | null {
  if (user.status !== "banned") return null;
  return user.banExpires ? "suspended" : "banned";
}
