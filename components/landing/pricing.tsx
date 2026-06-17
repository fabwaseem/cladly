"use client";

import { CheckCircle, Sparkle } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { PricingIntervalToggle } from "@/components/billing/pricing-interval-toggle";
import { FadeIn, Stagger, StaggerItem } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  MARKETING_PLANS,
  planFeaturesForDisplay,
  type BillingInterval,
} from "@/lib/billing/plans";
import {
  formatTrialLabel,
  planPriceForInterval,
} from "@/lib/billing/pricing-display";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function Pricing({
  aiEnabled = true,
  trialDays = 0,
}: {
  aiEnabled?: boolean;
  trialDays?: number;
}) {
  const [billingInterval, setBillingInterval] = useState<BillingInterval>("monthly");
  const showTrial = trialDays > 0;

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
            {showTrial
              ? `Try Pro free for ${trialDays} days. No credit card required to start on Launch.`
              : "No credit card to start. No hidden fees. Cancel any time."}
          </p>
        </FadeIn>

        <FadeIn className="mb-8 flex justify-center">
          <PricingIntervalToggle
            billingInterval={billingInterval}
            onIntervalChange={setBillingInterval}
          />
        </FadeIn>

        <Stagger className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {MARKETING_PLANS.map((plan) => {
            const { amount, period, yearlyDiscount } = planPriceForInterval(
              plan.price,
              plan.priceYearly,
              billingInterval,
            );
            const trial =
              showTrial && plan.id === "pro"
                ? formatTrialLabel({ trialDays, price: amount, period })
                : null;

            return (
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

                      <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="font-display text-4xl font-extrabold text-clad-ink">
                          {plan.id === "free" ? plan.price : amount}
                        </span>
                        <span className="text-base font-medium text-clad-ink-muted">
                          / {plan.id === "free" ? plan.period.replace("per ", "") : period}
                        </span>
                        {plan.id !== "free" &&
                        billingInterval === "yearly" &&
                        yearlyDiscount ? (
                          <Badge variant="pro" className="normal-case tracking-normal">
                            Save {yearlyDiscount}%
                          </Badge>
                        ) : null}
                      </div>

                      {trial ? (
                        <p className="mt-3 text-sm font-medium text-clad-accent">{trial}</p>
                      ) : (
                        <CardDescription className="mt-3">{plan.description}</CardDescription>
                      )}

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
                        <Link href="/signup">
                          {showTrial && plan.id === "pro"
                            ? `Start ${trialDays}-day free trial`
                            : (plan.cta ?? `Get ${plan.name}`)}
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
