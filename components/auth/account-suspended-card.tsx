"use client";

import { Clock, ShieldWarning } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";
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
          <a href="mailto:support@cladly.bio" className="cinema-auth-link">
            Contact support
          </a>
        </>
      }
    >
      <div className="cinema-auth-status">
        <div className="cinema-auth-status__icon cinema-auth-status__icon--warn">
          <ShieldWarning className="size-7" weight="duotone" />
        </div>

        {expiresAt ? (
          <div className="cinema-auth-status__panel">
            <div className="cinema-auth-status__panel-label">
              <Clock className="size-4" weight="duotone" />
              Suspension ends
            </div>
            <p className="cinema-auth-status__panel-value">{formatDateTime(expiresAt)}</p>
            <p className="cinema-auth-status__panel-meta">{formatRelativeTime(expiresAt)}</p>
          </div>
        ) : (
          <p className="cinema-auth-status__copy">
            Suspension end time is unavailable. Try signing in again later or contact
            support.
          </p>
        )}

        {banReason ? (
          <p className="cinema-auth-status__copy">
            Reason: <span>{banReason}</span>
          </p>
        ) : null}

        <PillButton href="/login" variant="dark" className="w-full">
          Back to sign in
        </PillButton>
      </div>
    </AuthCard>
  );
}
