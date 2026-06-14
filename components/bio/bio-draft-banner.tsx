"use client";

import { Eye } from "@phosphor-icons/react";
import Link from "next/link";

import { StatusBanner, statusBannerActionClassName } from "@/components/common/status-banner";
import { Button } from "@/components/ui/button";

type BioDraftBannerProps = {
  username?: string;
};

export function BioDraftBanner(_props: BioDraftBannerProps) {
  return (
    <StatusBanner
      sticky
      icon={<Eye className="size-4 shrink-0 text-amber-600" weight="duotone" />}
      message={
        <>
          <span className="font-semibold">Draft preview</span>
          <span className="text-clad-ink-muted">
            {" "}
            · Only you can see this page until you publish it.
          </span>
        </>
      }
      action={
        <Button
          size="sm"
          variant="secondary"
          asChild
          className={statusBannerActionClassName}
        >
          <Link href="/dashboard?tab=settings">Publish in settings</Link>
        </Button>
      }
    />
  );
}
