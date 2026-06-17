"use client";

import { ArrowRight, CircleNotch, Sparkle } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

import { AI_CREDIT_COSTS } from "@/lib/billing/plans";
import {
  cladlyCreditsBillingHref,
  dashboardRoutes,
} from "@/lib/dashboard/nav";
import { scrollToCladlyCreditsSection } from "@/lib/dashboard/scroll-to-cladly-credits";
import { usePlan } from "@/lib/hooks/use-plan";
import { cn } from "@/lib/utils";

type CladlyCreditsHeaderProps = {
  className?: string;
};

export function CladlyCreditsHeader({ className }: CladlyCreditsHeaderProps) {
  const pathname = usePathname();
  const { aiEnabled, aiCredits, billingEnabled, isPending } = usePlan();
  const [open, setOpen] = useState(false);

  const onBillingPage = pathname.startsWith(dashboardRoutes.billing);

  function handleBuyMoreCreditsClick(
    event: React.MouseEvent<HTMLAnchorElement>,
  ) {
    setOpen(false);

    if (!onBillingPage) return;

    event.preventDefault();
    window.history.pushState(null, "", cladlyCreditsBillingHref);
    window.requestAnimationFrame(() => {
      scrollToCladlyCreditsSection("smooth");
    });
  }

  if (!aiEnabled) return null;

  const lowBalance =
    aiCredits.allowance > 0 &&
    aiCredits.remaining <= Math.max(2, aiCredits.allowance * 0.2);
  const percent =
    aiCredits.allowance > 0
      ? Math.min((aiCredits.remaining / aiCredits.allowance) * 100, 100)
      : 0;

  return (
    <div
      className={cn("relative", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocusCapture={() => setOpen(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <div
        tabIndex={0}
        className={cn(
          "flex h-9 cursor-default items-center gap-1.5 rounded-full border border-clad-border bg-clad-surface px-2.5 outline-none transition-colors",
          open && "border-clad-accent/30 bg-clad-surface-2",
          lowBalance && !isPending && "border-clad-accent/30",
        )}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={
          isPending
            ? "Loading Cladly credits"
            : `${aiCredits.remaining} of ${aiCredits.allowance} Cladly credits remaining`
        }
      >
        <Sparkle className="h-3.5 w-3.5 shrink-0 text-clad-accent" weight="duotone" />
        {isPending ? (
          <CircleNotch className="h-3.5 w-3.5 animate-spin text-clad-ink-muted" />
        ) : (
          <span className="text-sm font-semibold tabular-nums text-clad-ink">
            {aiCredits.remaining}
          </span>
        )}
      </div>

      {!isPending ? (
        <div
          className={cn(
            "absolute right-0 top-full z-50 pt-1.5",
            open
              ? "pointer-events-auto visible"
              : "pointer-events-none invisible",
          )}
        >
          <div
            role="tooltip"
            className={cn(
              "w-64 origin-top-right overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface shadow-[0_12px_32px_var(--clad-shadow-layer)] transition-all duration-150",
              open
                ? "translate-y-0 scale-100 opacity-100"
                : "-translate-y-1 scale-[0.98] opacity-0",
            )}
          >
            <div className="border-b border-clad-border bg-clad-accent-subtle/40 px-3.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-clad-ink">
                    Cladly credits
                  </p>
                  <p className="mt-0.5 text-xs text-clad-ink-muted">
                    Lifetime bank · never resets
                  </p>
                </div>
                <p
                  className={cn(
                    "font-display text-2xl font-bold tabular-nums leading-none",
                    lowBalance ? "text-clad-accent" : "text-clad-ink",
                  )}
                >
                  {aiCredits.remaining}
                </p>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[10px] text-clad-ink-muted">
                  <span>{aiCredits.remaining} left</span>
                  <span>{aiCredits.allowance} total</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-clad-surface">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-clad-accent to-clad-accent-mid transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 px-3.5 py-3">
              {aiCredits.purchased > 0 ? (
                <p className="text-xs text-clad-ink-muted">
                  <span className="font-medium text-clad-ink">
                    {aiCredits.purchased}
                  </span>{" "}
                  purchased ·{" "}
                  <span className="font-medium text-clad-ink">
                    {aiCredits.tierAllowance}
                  </span>{" "}
                  from plan
                </p>
              ) : null}

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["Skin", AI_CREDIT_COSTS.aiSkin],
                    ["SEO", AI_CREDIT_COSTS.aiSeo],
                    ["Enhance", AI_CREDIT_COSTS.aiEnhance],
                  ] as const
                ).map(([label, cost]) => (
                  <div
                    key={label}
                    className="rounded-clad-sm border border-clad-border bg-clad-surface-2/70 px-2 py-1.5 text-center"
                  >
                    <p className="text-[10px] text-clad-ink-muted">{label}</p>
                    <p className="font-mono text-xs font-semibold text-clad-ink">
                      {cost}
                    </p>
                  </div>
                ))}
              </div>

              {billingEnabled ? (
                <Link
                  href={cladlyCreditsBillingHref}
                  onClick={handleBuyMoreCreditsClick}
                  className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-clad-md border border-clad-border bg-clad-surface-2 px-3 py-2 text-xs font-medium text-clad-ink transition-colors hover:border-clad-accent/30 hover:bg-clad-accent-subtle/50 hover:text-clad-accent"
                >
                  Buy more credits
                  <ArrowRight className="h-3.5 w-3.5" weight="bold" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
