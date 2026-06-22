"use client";

import { Prohibit } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { PillButton } from "@/components/landing/cinematic/ui/primitives";

type RestrictionLookup = {
  restricted: boolean;
  type?: "suspended" | "banned";
  banReason?: string | null;
};

export function AccountBannedCard() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const reasonParam = searchParams.get("reason");
  const [banReason, setBanReason] = useState<string | null>(reasonParam);

  useEffect(() => {
    if (banReason || !email) return;

    void fetch(
      `/api/auth/account-restriction?email=${encodeURIComponent(email)}`,
    )
      .then((response) => response.json())
      .then((data: RestrictionLookup) => {
        if (!data.restricted || data.type !== "banned") return;
        if (data.banReason) setBanReason(data.banReason);
      })
      .catch(() => undefined);
  }, [banReason, email]);

  return (
    <AuthCard
      title="Account banned"
      description="Your account has been permanently restricted from Cladly."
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
        <div className="cinema-auth-status__icon cinema-auth-status__icon--error">
          <Prohibit className="size-7" weight="duotone" />
        </div>

        {banReason ? (
          <p className="cinema-auth-status__copy">
            Reason: <span>{banReason}</span>
          </p>
        ) : (
          <p className="cinema-auth-status__copy">
            If you believe this is a mistake, contact support.
          </p>
        )}

        <PillButton href="/login" variant="dark" className="w-full">
          Back to sign in
        </PillButton>
      </div>
    </AuthCard>
  );
}
