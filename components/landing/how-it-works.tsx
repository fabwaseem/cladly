"use client";

import { IdentificationBadge, LinkSimple, RocketLaunch } from "@phosphor-icons/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Container } from "@/components/ui/container";

const steps = [
  {
    icon: IdentificationBadge,
    step: "Step 1",
    title: "Claim your link",
    description:
      "Sign up, tell us your profession, and grab cladly.bio/yourname before someone else does.",
  },
  {
    icon: LinkSimple,
    step: "Step 2",
    title: "Add your links",
    description:
      "Pick your platforms and type your handle — we build the URLs. Drag to reorder, toggle to hide.",
  },
  {
    icon: RocketLaunch,
    step: "Step 3",
    title: "Paste it everywhere",
    description:
      "Hit publish and drop your one link in every bio. Watch views and clicks roll into Insight.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            03 — How it works
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Three steps. Three minutes. You&apos;re live.
          </h2>
        </FadeIn>

        <Stagger className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          {/* connector line */}
          <div
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-clad-border-strong to-transparent md:block"
            aria-hidden
          />

          {steps.map((step) => (
            <StaggerItem key={step.title} className="relative text-center">
              <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-accent shadow-[0_4px_16px_var(--clad-shadow-layer)]">
                <step.icon className="h-6 w-6" weight="duotone" />
              </div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-clad-copper">
                {step.step}
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-clad-ink">
                {step.title}
              </h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-clad-ink-muted">
                {step.description}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
