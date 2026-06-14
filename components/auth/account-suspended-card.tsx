"use client";

import { Clock, ShieldWarning } from "@phosphor-icons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRelativeTime } from "@/lib/format/date";

type RestrictionLookup = {
  restricted: boolean;
  type?: "suspended" | "banned";
  banExpires?: string | null;
  banReason?: string | null;
};

export function AccountSuspendedCard() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const reason = searchParams.get("reason");
  const expiresParam = searchParams.get("expires");

  const [expiresAt, setExpiresAt] = useState<string | null>(expiresParam);
  const [banReason, setBanReason] = useState<string | null>(reason);

  useEffect(() => {
    if (expiresAt || !email) return;

    void fetch(
      `/api/auth/account-restriction?email=${encodeURIComponent(email)}`,
    )
      .then((response) => response.json())
      .then((data: RestrictionLookup) => {
        if (!data.restricted || data.type !== "suspended") return;
        if (data.banExpires) setExpiresAt(data.banExpires);
        if (data.banReason) setBanReason(data.banReason);
      })
      .catch(() => undefined);
  }, [email, expiresAt]);

  return (
    <AuthCard
      title="Account suspended"
      description="Your account is temporarily restricted. You can sign in again after the suspension ends."
      footer={
        <>
          Need help?{" "}
          <a
            href="mailto:support@cladly.bio"
            className="font-medium text-clad-accent hover:underline"
          >
            Contact support
          </a>
        </>
      }
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-600">
          <ShieldWarning className="size-7" weight="duotone" />
        </div>

        {expiresAt ? (
          <div className="w-full rounded-clad-md border border-clad-border bg-clad-surface-2/80 px-4 py-3">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-clad-ink">
              <Clock className="size-4 text-amber-600" weight="duotone" />
              Suspension ends
            </div>
            <p className="mt-1 text-base font-semibold text-clad-ink">
              {formatDateTime(expiresAt)}
            </p>
            <p className="mt-1 text-sm text-clad-ink-muted">
              {formatRelativeTime(expiresAt)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-clad-ink-muted">
            Suspension end time is unavailable. Try signing in again later or
            contact support.
          </p>
        )}

        {banReason ? (
          <p className="text-sm text-clad-ink-muted">
            Reason: <span className="text-clad-ink">{banReason}</span>
          </p>
        ) : null}

        <Button asChild className="w-full">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
