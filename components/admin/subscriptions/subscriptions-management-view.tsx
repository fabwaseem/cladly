"use client";

import { CreditCard, CurrencyDollar, Ticket } from "@phosphor-icons/react";
import { useState } from "react";

import { SubscriptionsCouponsView } from "@/components/admin/subscriptions/subscriptions-coupons-view";
import { SubscriptionsListView } from "@/components/admin/subscriptions/subscriptions-list-view";
import { SubscriptionsRevenueView } from "@/components/admin/subscriptions/subscriptions-revenue-view";
import { cn } from "@/lib/utils";

type Tab = "subscriptions" | "revenue" | "coupons";

const TABS: {
  id: Tab;
  label: string;
  description: string;
  icon: typeof CreditCard;
}[] = [
  {
    id: "subscriptions",
    label: "Subscriptions",
    description: "View and manage plans",
    icon: CreditCard,
  },
  {
    id: "revenue",
    label: "Revenue",
    description: "MRR, refunds, failures",
    icon: CurrencyDollar,
  },
  {
    id: "coupons",
    label: "Coupons",
    description: "Discounts & promo codes",
    icon: Ticket,
  },
];

export function SubscriptionsManagementView() {
  const [tab, setTab] = useState<Tab>("subscriptions");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink">
          Subscription management
        </h1>
        <p className="mt-1 text-sm text-clad-ink-muted">
          Plans, billing, revenue, trials, refunds, and promotional discounts.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex items-start gap-3 rounded-clad-lg border px-4 py-3 text-left transition-colors",
                active
                  ? "border-clad-accent/30 bg-clad-accent-subtle"
                  : "border-clad-border-strong bg-clad-surface hover:bg-clad-surface-2/60",
              )}
            >
              <Icon
                className={cn(
                  "mt-0.5 size-5 shrink-0",
                  active ? "text-clad-accent" : "text-clad-ink-muted",
                )}
                weight={active ? "fill" : "duotone"}
              />
              <span>
                <span
                  className={cn(
                    "block text-sm font-semibold",
                    active ? "text-clad-accent" : "text-clad-ink",
                  )}
                >
                  {item.label}
                </span>
                <span className="block text-[11px] text-clad-ink-muted">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {tab === "subscriptions" ? <SubscriptionsListView /> : null}
      {tab === "revenue" ? <SubscriptionsRevenueView /> : null}
      {tab === "coupons" ? <SubscriptionsCouponsView /> : null}
    </div>
  );
}
