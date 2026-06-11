"use client";

import { useSyncExternalStore } from "react";

import type { CountdownBlockConfig } from "@/lib/blocks/types";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function subscribeToClock(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

// Server snapshot is null so SSR/hydration render the "--" placeholder.
function serverSnapshot(): number | null {
  return null;
}

function partsUntil(target: number, nowSec: number): Parts | null {
  const diff = target - nowSec * 1000;
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

export function CountdownBlock({ config }: { config: CountdownBlockConfig }) {
  const target = Date.parse(config.targetDate);
  const nowSec = useSyncExternalStore(
    subscribeToClock,
    nowSeconds,
    serverSnapshot,
  );

  const mounted = nowSec !== null;
  const parts = mounted ? partsUntil(target, nowSec) : null;
  const finished = mounted && parts === null;

  const segments: { value: number; label: string }[] = parts
    ? [
        { value: parts.days, label: "Days" },
        { value: parts.hours, label: "Hours" },
        { value: parts.minutes, label: "Min" },
        { value: parts.seconds, label: "Sec" },
      ]
    : [
        { value: -1, label: "Days" },
        { value: -1, label: "Hours" },
        { value: -1, label: "Min" },
        { value: -1, label: "Sec" },
      ];

  return (
    <div className="rounded-clad-lg border border-clad-border-strong bg-clad-surface p-5 text-center shadow-[0_2px_0_var(--clad-shadow-layer)]">
      <p className="font-display text-base font-bold tracking-tight text-clad-ink">
        {config.title}
      </p>

      {finished ? (
        <p className="mt-3 text-sm font-semibold text-clad-accent">
          It&apos;s here!
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-4 gap-2" aria-live="off">
          {segments.map((segment) => (
            <div
              key={segment.label}
              className="rounded-clad-md bg-clad-surface-2 px-1 py-2.5"
            >
              <span className="block font-mono text-xl font-bold tabular-nums text-clad-accent">
                {segment.value < 0
                  ? "--"
                  : String(segment.value).padStart(2, "0")}
              </span>
              {config.showLabels ? (
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-clad-ink-muted">
                  {segment.label}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
