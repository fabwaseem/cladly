"use client";

import { CheckCircle, Sparkle } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { MARKETING_PLANS, planFeaturesForDisplay } from "@/lib/billing/plans";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function Pricing({ aiEnabled = true }: { aiEnabled?: boolean }) {
  return (
    <section id="pricing" className="border-y border-clad-border bg-clad-surface-2/50 py-20 md:py-28">
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            06 — Pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Start free. Upgrade when your audience grows.
          </h2>
          <p className="mt-4 text-clad-ink-muted">
            No credit card to start. No hidden fees. Cancel any time.
          </p>
        </FadeIn>

        <Stagger className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {MARKETING_PLANS.map((plan) => (
            <StaggerItem key={plan.id} className="h-full">
              <motion.div
                whileHover={{ y: -4 }}
                transition={transitions.spring}
                className="h-full"
              >
                <Card
                  className={cn(
                    "relative flex h-full flex-col overflow-hidden p-0",
                    plan.highlighted && "border-clad-accent/30 ring-2 ring-clad-accent/25",
                  )}
                >
                  {plan.highlighted ? (
                    <div className="flex items-center justify-center gap-1.5 border-b border-clad-accent/20 bg-clad-accent py-2.5 text-xs font-semibold tracking-wide text-white">
                      <Sparkle className="h-3.5 w-3.5" weight="fill" />
                      Most popular
                    </div>
                  ) : null}

                  <div className="relative flex h-full flex-col p-8">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle>{plan.name}</CardTitle>
                    </div>
                    <CardDescription>{plan.description}</CardDescription>

                    <p className="mt-6 font-display text-4xl font-extrabold text-clad-ink">
                      {plan.price}
                      <span className="ml-1.5 text-base font-medium text-clad-ink-muted">
                        / {plan.period}
                      </span>
                    </p>

                    <ul className="mt-8 flex-1 space-y-3">
                      {planFeaturesForDisplay(plan.features, aiEnabled).map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm text-clad-ink-muted"
                        >
                          <CheckCircle
                            className={cn(
                              "h-5 w-5 shrink-0",
                              plan.highlighted ? "text-clad-accent" : "text-clad-success",
                            )}
                            weight="duotone"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="mt-8 w-full"
                      variant={plan.highlighted ? "primary" : "secondary"}
                      asChild
                    >
                      <Link href="/signup">{plan.cta ?? `Get ${plan.name}`}</Link>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
