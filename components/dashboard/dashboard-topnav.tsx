"use client";

import { Bell, MagnifyingGlass } from "@phosphor-icons/react";
import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CladlyCreditsHeader } from "@/components/dashboard/cladly-credits-header";
import { UserMenu } from "@/components/dashboard/user-menu";
import { getDashboardNav, dashboardRoutes, type DashboardTab } from "@/lib/dashboard/nav";
import { cn } from "@/lib/utils";

type DashboardTopnavProps = {
  activeTab: DashboardTab;
  billingEnabled?: boolean;
};

export function DashboardTopnav({
  activeTab,
  billingEnabled = true,
}: DashboardTopnavProps) {
  const navItems = getDashboardNav(billingEnabled);

  return (
    <header className="border-b border-clad-border bg-clad-surface/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo size="sm" className="shrink-0" />

        <nav
          aria-label="Dashboard"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-clad-border bg-clad-surface-2/80 p-1 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;

            return (
              <Link
                key={item.id}
                href={dashboardRoutes[item.id]}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-all lg:px-5",
                  isActive
                    ? "bg-gradient-to-br from-clad-accent to-clad-accent-mid text-white shadow-[0_4px_14px_var(--clad-accent-glow)]"
                    : "text-clad-ink-muted hover:bg-clad-surface hover:text-clad-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* <button
            type="button"
            aria-label="Search"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink sm:flex"
          >
            <MagnifyingGlass className="h-4 w-4" weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
          >
            <Bell className="h-4 w-4" weight="duotone" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-clad-error" />
          </button> */}
          <ThemeToggle />
          <CladlyCreditsHeader compact />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
