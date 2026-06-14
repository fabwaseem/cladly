"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserStatus } from "@/generated/prisma/client";

type UserStatusBadgeProps = {
  status: UserStatus;
  emailVerified: boolean;
  role: string;
  className?: string;
};

export function UserStatusBadge({
  status,
  emailVerified,
  role,
  className,
}: UserStatusBadgeProps) {
  if (status === "deleted") {
    return (
      <Badge variant="draft" className={cn("normal-case", className)}>
        Deleted
      </Badge>
    );
  }

  if (status === "banned") {
    return (
      <Badge variant="draft" className={cn("normal-case", className)}>
        Banned
      </Badge>
    );
  }

  if (!emailVerified) {
    return (
      <Badge variant="draft" className={cn("normal-case", className)}>
        Unverified
      </Badge>
    );
  }

  if (role === "admin") {
    return (
      <Badge variant="pro" className={cn("normal-case", className)}>
        Admin
      </Badge>
    );
  }

  return (
    <Badge variant="live" className={cn("normal-case", className)}>
      Active
    </Badge>
  );
}
