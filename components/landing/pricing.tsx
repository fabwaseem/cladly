"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to launch your page.",
    cta: "Create your page",
    features: [
      "1 link-in-bio page",
      "Unlimited links",
      "All starter skins",
      "Basic analytics",
      "Cladly badge on page",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$6",
    period: "per month",
    description: "For creators growing an audience.",
    cta: "Start Pro",
    highlighted: true,
    features: [
      "Everything in Free",
      "All skins + custom accents",
      "Advanced analytics",
      "Email collection",
      "Remove Cladly badge",
      "Priority support",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: "$18",
    period: "per month",
    description: "For teams, agencies, and power users.",
    cta: "Get Business",
    features: [
      "Everything in Pro",
      "5 pages",
      "Team members",
      "Custom domain",
      "API access",
    ],
  },
];

export function Pricing() {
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
          {plans.map((plan) => (
            <StaggerItem key={plan.id} className="h-full">
              <motion.div
                whileHover={{ y: -4 }}
                transition={transitions.spring}
                className="h-full"
              >
                <Card
                  className={cn(
                    "relative flex h-full flex-col overflow-hidden p-8",
                    plan.highlighted && "border-clad-accent/30 ring-2 ring-clad-accent/25",
                  )}
                >
                  {plan.highlighted ? (
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-br from-clad-accent/10 to-transparent"
                      aria-hidden
                    />
                  ) : null}

                  <div className="relative flex h-full flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle>{plan.name}</CardTitle>
                      {plan.highlighted ? <Badge variant="pro">Popular</Badge> : null}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>

                    <p className="mt-6 font-display text-4xl font-extrabold text-clad-ink">
                      {plan.price}
                      <span className="ml-1.5 text-base font-medium text-clad-ink-muted">
                        / {plan.period}
                      </span>
                    </p>

                    <ul className="mt-8 flex-1 space-y-3">
                      {plan.features.map((feature) => (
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
                      <Link href="/signup">{plan.cta}</Link>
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
