"use client";

import {
  Article,
  Gear,
  LinkSimple,
  Palette,
} from "@phosphor-icons/react";
import Link from "next/link";

import { dashboardNav, dashboardRoutes, type DashboardTab } from "@/lib/dashboard/nav";
import { cn } from "@/lib/utils";

const navIcons = {
  page: Article,
  links: LinkSimple,
  skin: Palette,
  settings: Gear,
} as const;

type DashboardMobileNavProps = {
  activeTab: DashboardTab;
};

export function DashboardMobileNav({ activeTab }: DashboardMobileNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-clad-border bg-clad-glass px-2 py-2 backdrop-blur-xl backdrop-saturate-150 md:hidden"
      aria-label="Mobile dashboard"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {dashboardNav.map((item) => {
          const Icon = navIcons[item.id];
          const isActive = activeTab === item.id;

          return (
            <Link
              key={item.id}
              href={dashboardRoutes[item.id]}
              className={cn(
                "flex min-w-[4.5rem] flex-col items-center gap-1 rounded-clad-md px-3 py-2 text-[11px] font-medium transition-colors",
                isActive ? "text-clad-accent" : "text-clad-ink-muted",
              )}
            >
              <Icon className="h-5 w-5" weight={isActive ? "duotone" : "regular"} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
