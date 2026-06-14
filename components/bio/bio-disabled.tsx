import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";

type BioDisabledProps = {
  isOwner?: boolean;
};

export function BioDisabled({ isOwner = false }: BioDisabledProps) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <div className="pointer-events-none absolute inset-0 clad-hero-glow" aria-hidden />

      <div className="relative">
        <div className="mb-8 flex justify-center">
          <Logo size="md" />
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
          This page is unavailable
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-clad-ink-muted">
          {isOwner
            ? "This page was disabled by Cladly and is not visible to the public. Contact support if you need it restored."
            : "This Cladly page has been disabled. If you own this page, contact support."}
        </p>

        <Button className="mt-8" variant="secondary" asChild>
          <Link href={isOwner ? "/dashboard" : "/"}>
            {isOwner ? "Back to dashboard" : "Go home"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
