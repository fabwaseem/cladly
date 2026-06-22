import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

export function BioUnpublished() {
  return (
    <CinematicStandaloneShell>
      <StandaloneMessage
        title="This page isn&apos;t live yet"
        description="The owner hasn&apos;t published this Cladly page. Check back later or create your own."
      >
        <PillButton href="/signup" variant="dark" arrow="right">
          Create your page — free
        </PillButton>
      </StandaloneMessage>
    </CinematicStandaloneShell>
  );
}
