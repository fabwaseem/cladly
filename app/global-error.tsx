"use client";

import "@/app/styles/cinematic-landing.css";
import "@/app/styles/globals.css";

import { PillButton } from "@/components/landing/cinematic/ui/primitives";
import { StandaloneMessage } from "@/components/standalone/standalone-message";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="cinema-landing cinema-standalone">
          <div className="cinema-standalone__glow" aria-hidden />
          <div className="cinema-standalone__body">
            <div className="shell cinema-standalone__inner">
              <StandaloneMessage
                title="Something went wrong"
                description={
                  <>
                    A critical error occurred. Please try again.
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
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
