"use client";

import {
  ChartLineUp,
  CreditCard,
  LinkSimple,
  UsersThree,
} from "@phosphor-icons/react";
import Link from "next/link";

import { getDashboardNav, dashboardRoutes, type DashboardTab } from "@/lib/dashboard/nav";
import { cn } from "@/lib/utils";

const navIcons: Partial<Record<DashboardTab, React.ComponentType<{ className?: string; weight?: "regular" | "duotone" }>>> = {
  mylink: LinkSimple,
  audience: UsersThree,
  insight: ChartLineUp,
  billing: CreditCard,
};

type DashboardMobileNavProps = {
  activeTab: DashboardTab;
  billingEnabled?: boolean;
};

export function DashboardMobileNav({
  activeTab,
  billingEnabled = true,
}: DashboardMobileNavProps) {
  const navItems = getDashboardNav(billingEnabled);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-clad-border bg-clad-glass px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl backdrop-saturate-150 md:hidden"
      aria-label="Mobile dashboard"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {navItems.map((item) => {
          const Icon = navIcons[item.id];
          const isActive = activeTab === item.id;
          if (!Icon) return null;

          return (
            <Link
              key={item.id}
              href={dashboardRoutes[item.id]}
              className={cn(
                "flex min-w-[3.75rem] flex-col items-center gap-1 rounded-clad-md px-2 py-1.5 text-[10px] font-medium transition-colors",
                isActive ? "text-clad-accent" : "text-clad-ink-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  isActive && "bg-clad-accent-subtle",
                )}
              >
                <Icon className="h-5 w-5" weight={isActive ? "duotone" : "regular"} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
