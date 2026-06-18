"use client";

import {
  ArrowRight,
  CursorClick,
  Eye,
  Lightning,
  TrendUp,
} from "@phosphor-icons/react";
import Link from "next/link";

import { FadeIn } from "@/components/common/motion";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const CHART = [38, 52, 41, 66, 58, 74, 62, 70, 88, 79, 95, 84];

const MINI_STATS = [
  { icon: Eye, label: "Views", value: "4,740", trend: "+18%" },
  { icon: CursorClick, label: "Clicks", value: "2,281", trend: "+12%" },
  { icon: Lightning, label: "CTR", value: "48.1%", trend: "+3%" },
];

const TOP_LINKS = [
  { platform: "instagram", title: "Instagram", share: 86 },
  { platform: "youtube", title: "YouTube", share: 61 },
  { platform: "custom", title: "Portfolio", share: 38 },
];

export function InsightsShowcase() {
  return (
    <section
      id="insights"
      className="border-y border-clad-border bg-clad-surface-2/50 py-20 md:py-28"
    >
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* copy */}
          <FadeIn>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
              04 — Insight
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
              See what&apos;s working. Cut what isn&apos;t.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-clad-ink-muted">
              Every page ships with analytics — views, clicks, click-through
              rate, top links, referrers, devices, and the hours your audience
              is actually online. Know what&apos;s working so you can grow what
              matters. No pixels. No setup. No extra tab to check.
            </p>

            <ul className="mt-7 space-y-3">
              {[
                "Find out which links earn their spot",
                "Post when your audience is actually awake",
                "Track growth by country, device, and referrer",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-medium text-clad-ink"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
                    <TrendUp className="h-3.5 w-3.5" weight="bold" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <Button className="mt-9" asChild>
              <Link href="/signup">
                Start with analytics included
                <ArrowRight className="h-4 w-4" weight="duotone" />
              </Link>
            </Button>
          </FadeIn>

          {/* mock dashboard */}
          <FadeIn variant="scale" delay={0.1}>
            <div className="relative">
              <div
                className="pointer-events-none absolute -inset-6 rounded-clad-xl bg-gradient-to-br from-clad-accent/15 to-clad-copper/10 blur-2xl"
                aria-hidden
              />

              <div className="relative rounded-clad-xl border border-clad-border bg-clad-surface p-5 shadow-[0_24px_70px_var(--clad-shadow-layer)] sm:p-6">
                {/* mini stats */}
                <div className="grid grid-cols-3 gap-3">
                  {MINI_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-3"
                    >
                      <stat.icon
                        className="h-4 w-4 text-clad-accent"
                        weight="duotone"
                      />
                      <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-clad-ink-muted">
                        {stat.label}
                      </p>
                      <p className="font-display text-lg font-bold text-clad-ink">
                        {stat.value}
                      </p>
                      <p className="text-[10px] font-semibold text-clad-success">
                        {stat.trend}
                      </p>
                    </div>
                  ))}
                </div>

                {/* chart */}
                <div className="mt-5 rounded-clad-md border border-clad-border bg-clad-surface-2/40 p-4">
                  <p className="mb-3 font-mono text-[9px] uppercase tracking-widest text-clad-ink-muted">
                    Views · last 12 days
                  </p>
                  <div className="flex h-24 items-end gap-1.5">
                    {CHART.map((value, index) => (
                      <span
                        key={index}
                        className="flex-1 rounded-t-sm bg-gradient-to-t from-clad-accent/70 to-clad-accent-mid/70"
                        style={{ height: `${value}%` }}
                      />
                    ))}
                  </div>
                </div>

                {/* top links */}
                <div className="mt-5 space-y-3">
                  {TOP_LINKS.map((link) => (
                    <div key={link.title} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-clad-sm border border-clad-border bg-clad-surface-2 text-clad-ink">
                        <PlatformIcon platform={link.platform} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="mb-1 text-xs font-semibold text-clad-ink">
                          {link.title}
                        </p>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-clad-surface-2">
                          <span
                            className="block h-full rounded-full bg-gradient-to-r from-clad-copper to-clad-copper-mid"
                            style={{ width: `${link.share}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
