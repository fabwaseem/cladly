"use client";

import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-clad-canvas font-sans text-clad-ink antialiased">
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
          <Logo size="md" />
          <h1 className="mt-8 font-display text-3xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="mx-auto mt-3 max-w-md text-clad-ink-muted">
            A critical error occurred. Please try again.
            {error.digest ? (
              <span className="mt-1 block font-mono text-xs">
                Error code: {error.digest}
              </span>
            ) : null}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-clad-accent px-5 py-2.5 text-sm font-medium text-white"
            >
              Try again
            </button>
            <Button variant="secondary" asChild>
              <Link href="/">Go home</Link>
            </Button>
          </div>
        </div>
      </body>
    </html>
  );
}
