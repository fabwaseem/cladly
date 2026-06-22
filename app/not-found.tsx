import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

export default function NotFound() {
  return (
    <CinematicStandaloneShell>
      <StandaloneMessage
        title="Page not found"
        description="This page doesn&apos;t exist or may have moved."
      >
        <PillButton href="/" variant="dark" arrow="right">
          Back to home
        </PillButton>
      </StandaloneMessage>
    </CinematicStandaloneShell>
  );
}
