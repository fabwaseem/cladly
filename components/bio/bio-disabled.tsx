import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

type BioDisabledProps = {
  isOwner?: boolean;
};

export function BioDisabled({ isOwner = false }: BioDisabledProps) {
  return (
    <CinematicStandaloneShell>
      <StandaloneMessage
        title="This page is unavailable"
        description={
          isOwner
            ? "This page was disabled by Cladly and is not visible to the public. Contact support if you need it restored."
            : "This Cladly page has been disabled. If you own this page, contact support."
        }
      >
        <PillButton href={isOwner ? "/dashboard" : "/"} variant="dark">
          {isOwner ? "Back to dashboard" : "Go home"}
        </PillButton>
      </StandaloneMessage>
    </CinematicStandaloneShell>
  );
}
