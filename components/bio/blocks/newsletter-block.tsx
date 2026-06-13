"use client";

import { Check, PaperPlaneTilt } from "@phosphor-icons/react";
import { useState } from "react";

import type { NewsletterBlockConfig } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "done" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterBlock({
  config,
  username,
  preview = false,
}: {
  config: NewsletterBlockConfig;
  username: string;
  preview?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending" || status === "done") return;

    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email");
      return;
    }

    setError(null);
    setStatus("sending");

    if (preview) {
      setTimeout(() => setStatus("done"), 600);
      return;
    }

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email: email.trim() }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Could not subscribe");
      }

      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not subscribe");
    }
  }

  return (
    <div className="clad-newsletter rounded-clad-lg border border-clad-border-strong bg-clad-surface p-5 text-left shadow-[0_2px_0_var(--clad-shadow-layer)]">
      <p className="text-left font-display text-base font-bold tracking-tight text-clad-ink">
        {config.title}
      </p>
      {config.description ? (
        <p className="mt-1 text-left text-sm leading-relaxed text-clad-ink-muted">
          {config.description}
        </p>
      ) : null}

      {status === "done" ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-clad-md bg-clad-accent/10 px-4 py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clad-accent text-white">
            <Check className="h-3.5 w-3.5" weight="bold" />
          </span>
          <p className="text-sm font-semibold text-clad-ink">
            You&apos;re subscribed!
          </p>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
                if (status === "error") setStatus("idle");
              }}
              placeholder="you@email.com"
              aria-label="Email address"
              className="h-11 min-w-0 flex-1 rounded-clad-md border border-clad-border-strong bg-clad-surface px-3.5 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className={cn(
                "flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-clad-md bg-gradient-to-br from-clad-accent to-clad-accent-mid px-4 text-sm font-semibold text-white shadow-[0_2px_12px_var(--clad-accent-glow)] transition-opacity",
                status === "sending" && "opacity-70",
              )}
            >
              <PaperPlaneTilt className="h-4 w-4" weight="fill" />
              {status === "sending" ? "…" : config.buttonLabel}
            </button>
          </form>

          {error ? (
            <p className="mt-2 text-xs font-medium text-clad-error">{error}</p>
          ) : null}
        </>
      )}
    </div>
  );
}
