"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { PlanFeatureList } from "@/components/billing/plan-feature-list";
import { PlanPopularBadge } from "@/components/billing/plan-popular-badge";
import { PricingIntervalToggle } from "@/components/billing/pricing-interval-toggle";
import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  AI_CREDIT_COSTS,
  MARKETING_PLANS,
  type BillingInterval,
} from "@/lib/billing/plans";
import { planPriceForInterval } from "@/lib/billing/pricing-display";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function Pricing({ aiEnabled = true }: { aiEnabled?: boolean }) {
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>("monthly");

  return (
    <section
      id="pricing"
      className="border-y border-clad-border bg-clad-surface-2/50 py-20 md:py-28"
    >
      <Container>
        <FadeIn className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            06 — Pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-clad-ink md:text-4xl">
            Start free. Upgrade when your audience grows.
          </h2>
          <p className="mt-4 text-clad-ink-muted">
            No credit card to start on Launch. Cladly credits are a one-time
            bank for building your page — not a monthly allowance that expires.
          </p>
        </FadeIn>

        <FadeIn className="mb-8 flex justify-center">
          <PricingIntervalToggle
            billingInterval={billingInterval}
            onIntervalChange={setBillingInterval}
          />
        </FadeIn>

        <Stagger className="mx-auto grid max-w-5xl gap-6 pt-4 md:grid-cols-3">
          {MARKETING_PLANS.map((plan) => {
            const { amount, period, yearlyDiscount } = planPriceForInterval(
              plan.price,
              plan.priceYearly,
              billingInterval,
            );

            return (
              <StaggerItem key={plan.id} className="h-full">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={transitions.spring}
                  className="h-full"
                >
                  <Card
                    className={cn(
                      "relative flex h-full flex-col overflow-visible p-0",
                      plan.highlighted &&
                        "border-clad-accent/30 ring-2 ring-clad-accent/25",
                    )}
                  >
                    {plan.highlighted ? <PlanPopularBadge /> : null}

                    <div className="relative flex h-full flex-col overflow-hidden rounded-[inherit] p-6 md:p-7">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                      </div>

                      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                        <span className="font-display text-3xl font-extrabold tracking-tight text-clad-ink">
                          {plan.id === "free" ? plan.price : amount}
                        </span>
                        <span className="text-sm font-medium text-clad-ink-muted">
                          /{" "}
                          {plan.id === "free"
                            ? plan.period.replace("per ", "")
                            : period}
                        </span>
                        {plan.id !== "free" &&
                        billingInterval === "yearly" &&
                        yearlyDiscount ? (
                          <Badge
                            variant="pro"
                            className="text-[10px] normal-case tracking-normal"
                          >
                            Save {yearlyDiscount}%
                          </Badge>
                        ) : null}
                      </div>

                      <CardDescription className="mt-2 text-xs leading-snug">
                        {plan.description}
                      </CardDescription>

                      <div className="mt-5 flex-1 border-t border-clad-border/80 pt-4">
                        <PlanFeatureList
                          tier={plan.id}
                          aiEnabled={aiEnabled}
                          variant="landing"
                          billingInterval={billingInterval}
                          compact
                          highlighted={plan.highlighted}
                        />
                      </div>

                      <Button
                        className="mt-5 w-full"
                        variant={plan.highlighted ? "primary" : "secondary"}
                        asChild
                      >
                        <Link href="/signup">
                          {plan.cta ?? `Get ${plan.name}`}
                        </Link>
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}
