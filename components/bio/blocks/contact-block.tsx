"use client";

import { Check, PaperPlaneTilt } from "@phosphor-icons/react";
import { useState } from "react";

import type { ContactBlockConfig } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "done" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClassName =
  "h-11 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-3.5 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15";

export function ContactBlock({
  blockId,
  config,
  username,
  preview = false,
}: {
  blockId: string;
  config: ContactBlockConfig;
  username: string;
  preview?: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending" || status === "done") return;

    if (!message.trim()) {
      setError("Write a message first");
      return;
    }

    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email so they can reply");
      return;
    }

    setError(null);
    setStatus("sending");

    if (preview) {
      setTimeout(() => setStatus("done"), 600);
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          blockId,
          name: name.trim() || undefined,
          email: email.trim(),
          phone: phone.trim() || undefined,
          message: message.trim(),
          website,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Could not send message");
      }

      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send message");
    }
  }

  return (
    <div className="rounded-clad-lg border border-clad-border-strong bg-clad-surface p-5 shadow-[0_2px_0_var(--clad-shadow-layer)]">
      <p className="font-display text-base font-bold tracking-tight text-clad-ink">
        {config.title}
      </p>
      {config.description ? (
        <p className="mt-1 text-sm leading-relaxed text-clad-ink-muted">
          {config.description}
        </p>
      ) : null}

      {status === "done" ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-clad-md bg-clad-accent/10 px-4 py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clad-accent text-white">
            <Check className="h-3.5 w-3.5" weight="bold" />
          </span>
          <p className="text-sm font-semibold text-clad-ink">
            Message sent — thanks!
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5">
          {config.collectName ? (
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              maxLength={100}
              className={inputClassName}
            />
          ) : null}

          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
            }}
            placeholder="you@email.com"
            aria-label="Email address"
            className={inputClassName}
          />

          {config.collectPhone ? (
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone (optional)"
              aria-label="Phone number"
              maxLength={32}
              className={inputClassName}
            />
          ) : null}

          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setError(null);
            }}
            placeholder="Your message…"
            aria-label="Message"
            maxLength={2000}
            className="min-h-24 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-3.5 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
          />

          {/* Honeypot — hidden from humans, bots fill it in. */}
          <input
            type="text"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />

          {error ? (
            <p className="text-xs font-medium text-clad-error">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={status === "sending"}
            className={cn(
              "flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-clad-md bg-gradient-to-br from-clad-accent to-clad-accent-mid px-4 text-sm font-semibold text-white shadow-[0_2px_12px_var(--clad-accent-glow)] transition-opacity",
              status === "sending" && "opacity-70",
            )}
          >
            <PaperPlaneTilt className="h-4 w-4" weight="fill" />
            {status === "sending" ? "Sending…" : config.buttonLabel}
          </button>
        </form>
      )}
    </div>
  );
}
