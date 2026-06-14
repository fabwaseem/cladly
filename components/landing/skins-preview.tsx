"use client";

import { ArrowRight, ArrowSquareOut } from "@phosphor-icons/react";
import Link from "next/link";

import { Marquee } from "@/components/common/marquee";
import { FadeIn } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { skinDemoHref } from "@/lib/skins/demo-profiles";
import { SKINS } from "@/lib/skins/registry";
import type { SkinMeta } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

const splitIndex = Math.ceil(SKINS.length / 2);
const rowOne = SKINS.slice(0, splitIndex);
const rowTwo = SKINS.slice(splitIndex);

function SkinMarqueeCard({ skin }: { skin: SkinMeta }) {
  const demoHref = skin.comingSoon ? null : skinDemoHref(skin.id);

  const card = (
    <article
      className={cn(
        "flex h-full w-64 shrink-0 flex-col overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-shadow",
        demoHref &&
          "group-hover:border-clad-accent/30 group-hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]",
      )}
    >
      <div
        className={`flex h-24 shrink-0 items-start justify-between bg-gradient-to-br p-4 ${skin.previewAccent}`}
      >
        <Badge variant="neutral" className="text-[10px]">
          {skin.profession}
        </Badge>
        {skin.comingSoon ? (
          <Badge variant="pro" className="text-[10px]">
            Soon
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="flex items-center gap-1.5 font-display text-lg font-bold text-clad-ink justify-between ">
          <span>{skin.name}</span>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-snug text-clad-ink-muted">
          {skin.tagline}
        </p>
      </div>
    </article>
  );

  if (!demoHref) {
    return card;
  }

  return (
    <Link
      href={demoHref}
      target="_blank"
      rel="noopener noreferrer"
      className="group block h-full shrink-0 cursor-open-tab"
      aria-label={`Open ${skin.name} skin demo in a new tab`}
    >
      {card}
    </Link>
  );
}

export function SkinsPreview() {
  return (
    <section
      id="skins"
      className="overflow-hidden border-y border-clad-border bg-clad-surface-2/50 py-20 md:py-28"
    >
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            02 — Skins
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            A page that looks like your profession — not a template.
          </h2>
          <p className="mt-4 text-clad-ink-muted">
            Each skin is a full experience: layout, type, motion, and widgets
            built for how your craft shows up online. Click any skin to open a
            live demo.
          </p>
        </FadeIn>
      </Container>

      <FadeIn variant="fade" className="space-y-4">
        <Marquee pauseOnHover trackClassName="gap-4 pr-4">
          {rowOne.map((skin) => (
            <SkinMarqueeCard key={skin.id} skin={skin} />
          ))}
        </Marquee>
        <Marquee reverse speed={52} pauseOnHover trackClassName="gap-4 pr-4">
          {rowTwo.map((skin) => (
            <SkinMarqueeCard key={skin.id} skin={skin} />
          ))}
        </Marquee>
      </FadeIn>

      <Container>
        <FadeIn className="mt-12 text-center">
          <p className="text-sm text-clad-ink-muted">
            Don&apos;t see your profession yet? Start with a universal skin and
            switch the moment yours lands.
          </p>
          <Button variant="secondary" className="mt-5" asChild>
            <Link href="/signup">
              Pick your skin
              <ArrowRight className="h-4 w-4" weight="duotone" />
            </Link>
          </Button>
        </FadeIn>
      </Container>
    </section>
  );
}
