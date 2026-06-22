"use client";

import { Prohibit } from "@phosphor-icons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthSplitPanel } from "@/components/auth/auth-split-panel";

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
    <AuthSplitPanel
      title="Account banned"
      description="Your account has been permanently restricted from Cladly."
      backHref="/login"
      backLabel="Back to sign in"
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

        <Link href="/login" className="cinema-hero-claim__btn auth-accent-btn">
          Back to sign in
        </Link>
      </div>
    </AuthSplitPanel>
  );
}
