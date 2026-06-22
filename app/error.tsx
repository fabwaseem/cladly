"use client";

import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { CinematicStandaloneShell } from "@/components/standalone/cinematic-standalone-shell";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <CinematicStandaloneShell>
      <StandaloneMessage
        title="Something went wrong"
        description={
          <>
            An unexpected error occurred. Try again or head back home.
            {error.digest ? (
              <span className="cinema-standalone-card__code">
                Error code: {error.digest}
              </span>
            ) : null}
          </>
        }
      >
        <PillButton type="button" variant="dark" onClick={reset}>
          Try again
        </PillButton>
        <PillButton href="/" variant="outline">
          Go home
        </PillButton>
      </StandaloneMessage>
    </CinematicStandaloneShell>
  );
}
