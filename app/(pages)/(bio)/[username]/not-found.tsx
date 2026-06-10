import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";

export default function BioNotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <div className="pointer-events-none absolute inset-0 clad-hero-glow" aria-hidden />

      <div className="relative">
        <div className="mb-8 flex justify-center">
          <Logo size="md" />
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
          This page isn&apos;t claimed yet
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-clad-ink-muted">
          There&apos;s no published Cladly page at this address — but it could be yours.
        </p>

        <Button className="mt-8" asChild>
          <Link href="/signup">Claim this username</Link>
        </Button>
      </div>
    </div>
  );
}
