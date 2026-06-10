"use client";

import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";
import { motion } from "motion/react";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";

const freeFeatures = [
  "Any skin, unlimited links",
  "cladly.bio/username URL",
  "Profession widgets",
  "Custom accent color",
];

const proFeatures = [
  "Everything in Free",
  "Remove Cladly branding",
  "Click analytics",
  "Custom domain",
  "SEO meta tags",
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            03 — Pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Simple pricing for professionals
          </h2>
        </FadeIn>

        <Stagger className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <StaggerItem>
            <motion.div whileHover={{ y: -4 }} transition={transitions.spring}>
              <Card className="h-full p-8">
                <CardTitle>Free</CardTitle>
                <CardDescription>Get live and share your link today.</CardDescription>
                <p className="mt-6 font-display text-4xl font-extrabold text-clad-ink">
                  $0
                </p>
                <ul className="mt-8 space-y-3">
                  {freeFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-clad-ink-muted">
                      <CheckCircle className="h-5 w-5 shrink-0 text-clad-success" weight="duotone" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button className="mt-8 w-full" variant="secondary" asChild>
                  <Link href="/api/auth/sign-in/social?provider=google">Start free</Link>
                </Button>
              </Card>
            </motion.div>
          </StaggerItem>

          <StaggerItem>
            <motion.div whileHover={{ y: -4 }} transition={transitions.spring}>
              <Card className="relative h-full overflow-hidden border-clad-accent/30 p-8">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-clad-accent/10 to-transparent" />
                <div className="relative">
                  <CardTitle>Pro</CardTitle>
                  <CardDescription>Your link. Your domain. Your analytics.</CardDescription>
                  <p className="mt-6 font-display text-4xl font-extrabold text-clad-ink">
                    $9
                    <span className="text-base font-medium text-clad-ink-muted">/mo</span>
                  </p>
                  <ul className="mt-8 space-y-3">
                    {proFeatures.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-clad-ink-muted">
                        <CheckCircle className="h-5 w-5 shrink-0 text-clad-accent" weight="duotone" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-8 w-full" asChild>
                    <Link href="/api/auth/sign-in/social?provider=google">Go Pro</Link>
                  </Button>
                </div>
              </Card>
            </motion.div>
          </StaggerItem>
        </Stagger>
      </Container>
    </section>
  );
}
