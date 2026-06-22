"use client";

import { usePathname } from "next/navigation";

import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { buildSignupHref } from "@/lib/auth/pending-username";
import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

export function BioNotFoundMessage() {
  const pathname = usePathname();
  const segment = pathname?.replace(/^\//, "").split("/")[0] ?? "";

  return (
    <CinematicStandaloneShell>
      <StandaloneMessage
        title="This username is available"
        description="No one&apos;s published a Cladly page here yet — claim it and make it yours."
      >
        <PillButton href={buildSignupHref(segment)} variant="dark" arrow="right">
          Create your page — free
        </PillButton>
      </StandaloneMessage>
    </CinematicStandaloneShell>
  );
}
