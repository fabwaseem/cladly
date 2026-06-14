"use client";

import { UserSwitch } from "@phosphor-icons/react";
import { useState } from "react";

import { StatusBanner, statusBannerActionClassName } from "@/components/common/status-banner";
import { Button } from "@/components/ui/button";
import { stopImpersonatingAdmin } from "@/lib/api/admin-users-client";
import { useAuth } from "@/lib/hooks/use-auth";
import { toast } from "@/lib/toast";

export function ImpersonationBanner() {
  const { session, user } = useAuth();
  const [stopping, setStopping] = useState(false);

  if (!session?.session.impersonatedBy) return null;

  async function stop() {
    setStopping(true);
    try {
      await stopImpersonatingAdmin();
      window.location.href = "/admin/users";
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not stop impersonating.",
      );
      setStopping(false);
    }
  }

  const displayName = user?.name?.trim() || user?.email || "this user";

  return (
    <StatusBanner
      icon={
        <UserSwitch className="size-4 shrink-0 text-amber-600" weight="duotone" />
      }
      message={
        <>
          Impersonating <span className="font-semibold">{displayName}</span>
        </>
      }
      action={
        <Button
          size="sm"
          variant="secondary"
          disabled={stopping}
          onClick={() => void stop()}
          className={statusBannerActionClassName}
        >
          {stopping ? "Stopping…" : "Stop impersonating"}
        </Button>
      }
    />
  );
}
