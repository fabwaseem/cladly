"use client";

import { UserSwitch } from "@phosphor-icons/react";
import { useState } from "react";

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
    <div
      role="status"
      className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-clad-ink">
          <UserSwitch className="size-4 shrink-0 text-amber-600" weight="duotone" />
          <span>
            Impersonating <span className="font-semibold">{displayName}</span>
          </span>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={stopping}
          onClick={() => void stop()}
          className="shrink-0 border-amber-500/30 bg-clad-surface hover:bg-amber-500/10"
        >
          {stopping ? "Stopping…" : "Stop impersonating"}
        </Button>
      </div>
    </div>
  );
}
