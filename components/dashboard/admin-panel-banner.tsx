"use client";

import { ShieldCheck } from "@phosphor-icons/react";
import Link from "next/link";

import { StatusBanner, statusBannerActionClassName } from "@/components/common/status-banner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/hooks/use-auth";

export function AdminPanelBanner() {
  const { user } = useAuth();

  if (user?.role !== "admin") return null;

  return (
    <StatusBanner
      icon={
        <ShieldCheck className="size-4 shrink-0 text-amber-600" weight="fill" />
      }
      message={
        <>
          You&apos;re signed in as an <span className="font-semibold">admin</span>
        </>
      }
      action={
        <Button
          size="sm"
          variant="secondary"
          asChild
          className={statusBannerActionClassName}
        >
          <Link href="/admin">Go to admin panel</Link>
        </Button>
      }
    />
  );
}
