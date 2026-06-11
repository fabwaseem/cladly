"use client";

import { Check, EnvelopeSimple, PaperPlaneTilt, X } from "@phosphor-icons/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

type BioSubscribeWidgetProps = {
  username: string;
  accentColor?: string | null;
  /** Phone-preview mode — simulates success without writing data. */
  previewMode?: boolean;
  /** fixed = viewport overlay (live page); absolute = pinned inside a relative parent (phone preview). */
  position?: "fixed" | "absolute";
};

type Status = "idle" | "sending" | "done" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function BioSubscribeWidget({
  username,
  accentColor,
  previewMode = false,
  position = "fixed",
}: BioSubscribeWidgetProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const accent = accentColor ?? "#5B4FE8";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending" || status === "done") return;

    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email");
      return;
    }

    setError(null);
    setStatus("sending");

    if (previewMode) {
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
    <div
      className={cn(
        "pointer-events-none z-40 flex justify-center px-4",
        position === "absolute"
          ? "absolute inset-x-0 bottom-6 z-40"
          : "fixed inset-x-0 bottom-4 z-40",
      )}
    >
      {open ? (
        <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-black/10 bg-white/95 p-4 shadow-[0_16px_48px_rgba(0,0,0,0.22)] backdrop-blur-md">
          {status === "done" ? (
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: accent }}
              >
                <Check className="h-4.5 w-4.5" weight="bold" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-neutral-900">
                  You&apos;re subscribed!
                </p>
                <p className="text-xs text-neutral-500">
                  Thanks for joining @{username}&apos;s list.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close subscribe form"
                className="shrink-0 cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-4 w-4" weight="bold" />
              </button>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-neutral-900">
                    Stay in the loop
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Get updates from @{username} in your inbox.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close subscribe form"
                  className="shrink-0 cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                >
                  <X className="h-4 w-4" weight="bold" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="you@email.com"
                  autoFocus
                  className="h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition-shadow placeholder:text-neutral-400 focus:ring-2"
                  style={{ ["--tw-ring-color" as string]: `${accent}55` }}
                  aria-label="Email address"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className={cn(
                    "flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-opacity",
                    status === "sending" && "opacity-70",
                  )}
                  style={{ backgroundColor: accent }}
                >
                  <PaperPlaneTilt className="h-4 w-4" weight="fill" />
                  {status === "sending" ? "…" : "Join"}
                </button>
              </form>

              {error ? (
                <p className="mt-2 text-xs font-medium text-red-600">{error}</p>
              ) : null}
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="pointer-events-auto flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-[0_10px_32px_rgba(0,0,0,0.28)] transition-transform hover:scale-[1.03] active:scale-95"
          style={{ backgroundColor: accent }}
        >
          <EnvelopeSimple className="h-4.5 w-4.5" weight="fill" />
          Subscribe
        </button>
      )}
    </div>
  );
}
