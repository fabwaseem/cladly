"use client";

import { motion } from "motion/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";

const skins = [
  {
    codename: "Atelier",
    profession: "Designer",
    tagline: "Your portfolio, one tap away.",
    accent: "from-amber-500/20 to-stone-400/10",
  },
  {
    codename: "Terminal",
    profession: "Developer",
    tagline: "Ship links like you ship code.",
    accent: "from-emerald-500/20 to-slate-700/30",
  },
  {
    codename: "Encore",
    profession: "Musician",
    tagline: "One link for every stage.",
    accent: "from-rose-500/20 to-neutral-800/30",
  },
  {
    codename: "Rounds",
    profession: "Doctor",
    tagline: "Trust-first. Booking-ready.",
    accent: "from-blue-600/20 to-slate-200/20",
  },
];

export function SkinsPreview() {
  return (
    <section id="skins" className="border-y border-clad-border bg-clad-surface-2/50 py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            02 — Skins
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Four professions. Four experiences.
          </h2>
          <p className="mt-4 text-clad-ink-muted">
            Each skin is a codename — a fully designed experience for how that role
            presents online.
          </p>
        </FadeIn>

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {skins.map((skin) => (
            <StaggerItem key={skin.codename}>
              <motion.article
                className="group overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface"
                whileHover={{ y: -6, transition: transitions.spring }}
              >
                <div className={`h-28 bg-gradient-to-br ${skin.accent} p-5`}>
                  <Badge variant="neutral" className="text-[10px]">
                    {skin.profession}
                  </Badge>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold text-clad-ink">
                    {skin.codename}
                  </h3>
                  <p className="mt-2 text-sm text-clad-ink-muted">{skin.tagline}</p>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
