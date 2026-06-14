"use client";

import { Prohibit } from "@phosphor-icons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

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
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-clad-error/20 bg-clad-error/5 text-clad-error">
          <Prohibit className="size-7" weight="duotone" />
        </div>

        {banReason ? (
          <p className="text-sm text-clad-ink-muted">
            Reason: <span className="text-clad-ink">{banReason}</span>
          </p>
        ) : (
          <p className="text-sm text-clad-ink-muted">
            If you believe this is a mistake, contact support.
          </p>
        )}

        <Button asChild className="w-full">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
