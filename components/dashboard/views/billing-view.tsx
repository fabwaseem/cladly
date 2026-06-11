"use client";

import {
  Check,
  CreditCard,
  Crown,
  DownloadSimple,
  Gift,
  Plus,
  Receipt,
  Sparkle,
} from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ── Temp data (replace with real billing later) ── */

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to get started.",
    features: [
      "1 link-in-bio page",
      "Unlimited links",
      "4 skins",
      "Basic analytics",
      "Cladly badge on page",
    ],
    current: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$6",
    period: "per month",
    description: "For creators growing their audience.",
    features: [
      "Everything in Free",
      "All skins + custom accents",
      "Advanced analytics",
      "Email collection",
      "Remove Cladly badge",
      "Priority support",
    ],
    highlighted: true,
  },
  {
    id: "business",
    name: "Business",
    price: "$18",
    period: "per month",
    description: "For teams and power users.",
    features: [
      "Everything in Pro",
      "5 pages",
      "Team members",
      "Custom domain",
      "API access",
    ],
  },
];

const USAGE = [
  { label: "Pages", used: 1, limit: 1 },
  { label: "Links", used: 8, limit: null },
  { label: "Monthly views", used: 4740, limit: 10000 },
];

const INVOICES = [
  { id: "INV-0012", date: "Jun 1, 2026", amount: "$0.00", status: "Paid" },
  { id: "INV-0011", date: "May 1, 2026", amount: "$0.00", status: "Paid" },
  { id: "INV-0010", date: "Apr 1, 2026", amount: "$0.00", status: "Paid" },
];

/* ── Billing view ── */

function BetaOverlay() {
  return (
    <div
      className={cn(
        "z-30 flex justify-center bg-clad-surface/75 backdrop-blur-[6px]",
        /* Mobile: pin to visible viewport, card at top — no scrolling to find it */
        "fixed inset-x-0 top-16 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] items-start overflow-y-auto px-4 pt-5 pb-6",
        /* Desktop: cover billing section, centered card */
        "md:absolute md:inset-0 md:bottom-0 md:z-10 md:items-center md:overflow-visible md:rounded-clad-lg md:p-6",
      )}
    >
      <div className="w-full max-w-md rounded-clad-xl border border-clad-border-strong bg-clad-surface p-6 text-center shadow-[0_24px_80px_var(--clad-shadow-layer)] md:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
          <Gift className="h-7 w-7" weight="duotone" />
        </div>
        <Badge variant="pro" className="mt-5">
          <Sparkle className="h-3 w-3" weight="fill" />
          Beta
        </Badge>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-clad-ink">
          Everything is free
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
          Cladly is in beta — all features, skins, analytics, and email collection
          are included at no cost. Billing will open when we launch paid plans.
        </p>
        <p className="mt-4 font-mono text-xs text-clad-ink-muted">
          No card required · No charges during beta
        </p>
      </div>
    </div>
  );
}

export function BillingView() {
  return (
    <div className="relative space-y-6">
      <BetaOverlay />
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
          Billing
        </h1>
        <p className="mt-1 text-sm text-clad-ink-muted">
          Manage your plan, payment method, and invoices.
        </p>
      </div>

      {/* current plan + usage */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
              <Crown className="h-5 w-5" weight="duotone" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Free plan</CardTitle>
                <Badge variant="neutral">Current</Badge>
              </div>
              <CardDescription>
                You&apos;re on the free plan. Upgrade to unlock advanced analytics and
                more.
              </CardDescription>
            </div>
          </div>
          <Button size="sm">Upgrade to Pro</Button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {USAGE.map((item) => {
            const percent = item.limit
              ? Math.min((item.used / item.limit) * 100, 100)
              : 100;

            return (
              <div
                key={item.label}
                className="rounded-clad-md border border-clad-border bg-clad-surface-2/60 p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-clad-ink">{item.label}</p>
                  <p className="font-mono text-xs text-clad-ink-muted">
                    {item.used.toLocaleString()}
                    {item.limit ? ` / ${item.limit.toLocaleString()}` : " · unlimited"}
                  </p>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-clad-surface">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      item.limit
                        ? "bg-gradient-to-r from-clad-accent to-clad-accent-mid"
                        : "bg-clad-success/40",
                    )}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* plans */}
      <div>
        <h2 className="mb-4 font-display text-lg font-bold tracking-tight text-clad-ink">
          Plans
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col p-6",
                plan.highlighted && "ring-2 ring-clad-accent/35",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-clad-ink">
                  {plan.name}
                </h3>
                {plan.highlighted ? <Badge variant="pro">Popular</Badge> : null}
                {plan.current ? <Badge variant="neutral">Current</Badge> : null}
              </div>

              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-bold text-clad-ink">
                  {plan.price}
                </span>
                <span className="text-sm text-clad-ink-muted">/ {plan.period}</span>
              </div>
              <p className="mt-2 text-sm text-clad-ink-muted">{plan.description}</p>

              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-clad-ink"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-clad-success"
                      weight="bold"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.highlighted ? "primary" : "secondary"}
                size="sm"
                className="mt-6 w-full"
                disabled={plan.current}
              >
                {plan.current ? "Current plan" : `Get ${plan.name}`}
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* payment method */}
        <Card className="p-6">
          <div className="mb-5 flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
              <CreditCard className="h-5 w-5" weight="duotone" />
            </div>
            <div>
              <CardTitle>Payment method</CardTitle>
              <CardDescription>Used for plan charges and renewals.</CardDescription>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-clad-md border border-dashed border-clad-border-strong bg-clad-surface-2/50 p-8 text-center">
            <p className="text-sm font-medium text-clad-ink">No payment method yet</p>
            <p className="mt-1 max-w-60 text-xs text-clad-ink-muted">
              Add a card when you&apos;re ready to upgrade — the free plan needs
              nothing.
            </p>
            <Button variant="secondary" size="sm" className="mt-5">
              <Plus className="h-4 w-4" weight="bold" />
              Add payment method
            </Button>
          </div>
        </Card>

        {/* invoices */}
        <Card className="p-6">
          <div className="mb-5 flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-success/15 text-clad-success">
              <Receipt className="h-5 w-5" weight="duotone" />
            </div>
            <div>
              <CardTitle>Billing history</CardTitle>
              <CardDescription>Your past invoices and receipts.</CardDescription>
            </div>
          </div>

          <div className="divide-y divide-clad-border">
            {INVOICES.map((invoice) => (
              <div key={invoice.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-medium text-clad-ink">
                    {invoice.id}
                  </p>
                  <p className="text-xs text-clad-ink-muted">{invoice.date}</p>
                </div>
                <span className="font-mono text-sm text-clad-ink">{invoice.amount}</span>
                <Badge variant="live">{invoice.status}</Badge>
                <button
                  type="button"
                  aria-label={`Download ${invoice.id}`}
                  className="cursor-pointer rounded-full p-1.5 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
                >
                  <DownloadSimple className="h-4 w-4" weight="duotone" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
