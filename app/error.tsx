"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
        Something went wrong
      </h1>
      <p className="mx-auto mt-3 max-w-md text-clad-ink-muted">
        An unexpected error occurred. Try again or head back home.
        {error.digest ? (
          <span className="mt-1 block font-mono text-xs">
            Error code: {error.digest}
          </span>
        ) : null}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="secondary" asChild>
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
