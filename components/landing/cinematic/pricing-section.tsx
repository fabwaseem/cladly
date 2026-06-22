"use client";

import Link from "next/link";
import { useState } from "react";

import { PlanFeatureList } from "@/components/billing/plan-feature-list";
import { PricingIntervalToggle } from "@/components/billing/pricing-interval-toggle";
import {
  MARKETING_PLANS,
  type BillingInterval,
} from "@/lib/billing/plans";
import { planPriceForInterval } from "@/lib/billing/pricing-display";
import { cn } from "@/lib/utils";

import { Eyebrow } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

export function PricingSection({ aiEnabled = true }: { aiEnabled?: boolean }) {
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>("monthly");

  return (
    <section id="pricing" className="cinema-pricing">
      <div className="shell cinema-section__shell">
        <Reveal style="fade-up" className="cinema-pricing__header">
          <Eyebrow bordered>Pricing</Eyebrow>
          <LineReveal
            delay={100}
            className="cinema-section__title cinema-section__title--center"
            lines={["Start free. Upgrade when your audience grows."]}
          />
          <p className="cinema-pricing__lede">
            No credit card to start on Launch. Cladly credits are a one-time bank for
            building your page — not a monthly allowance that expires.
          </p>
        </Reveal>

        <Reveal delay={160} style="fade-up" className="cinema-pricing__toggle-wrap">
          <PricingIntervalToggle
            billingInterval={billingInterval}
            onIntervalChange={setBillingInterval}
            className="cinema-pricing__toggle"
          />
        </Reveal>

        <div className="cinema-pricing__grid">
          {MARKETING_PLANS.map((plan, index) => {
            const { amount, period, yearlyDiscount } = planPriceForInterval(
              plan.price,
              plan.priceYearly,
              billingInterval,
            );

            return (
              <Reveal
                key={plan.id}
                delay={200 + index * 90}
                style="fade-up"
                className={cn(
                  "cinema-panel cinema-pricing__card",
                  plan.highlighted && "cinema-pricing__card--highlight",
                )}
              >
                {plan.highlighted ? (
                  <span className="cinema-pricing__badge">Most popular</span>
                ) : null}

                <div className="cinema-pricing__card-head">
                  <h3 className="cinema-pricing__plan-name">{plan.name}</h3>
                  <div className="cinema-pricing__price-row">
                    <span className="cinema-pricing__price">
                      {plan.id === "free" ? plan.price : amount}
                    </span>
                    <span className="cinema-pricing__period">
                      /{" "}
                      {plan.id === "free"
                        ? plan.period.replace("per ", "")
                        : period}
                    </span>
                    {plan.id !== "free" &&
                    billingInterval === "yearly" &&
                    yearlyDiscount ? (
                      <span className="cinema-pricing__save">
                        Save {yearlyDiscount}%
                      </span>
                    ) : null}
                  </div>
                  <p className="cinema-pricing__description">{plan.description}</p>
                </div>

                <div className="cinema-pricing__features">
                  <PlanFeatureList
                    tier={plan.id}
                    aiEnabled={aiEnabled}
                    variant="landing"
                    billingInterval={billingInterval}
                    compact
                    highlighted={plan.highlighted}
                  />
                </div>

                <Link
                  href="/signup"
                  className={cn(
                    "cinema-pricing__cta",
                    plan.highlighted && "cinema-pricing__cta--primary",
                  )}
                >
                  {plan.cta ?? `Get ${plan.name}`}
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
