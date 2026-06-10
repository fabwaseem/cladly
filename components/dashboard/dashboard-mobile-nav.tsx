"use client";

import {
  Article,
  Gear,
  LinkSimple,
  Palette,
} from "@phosphor-icons/react";

import { dashboardNav, type DashboardTab } from "@/lib/dashboard/mock-data";
import { cn } from "@/lib/utils";

const navIcons = {
  page: Article,
  links: LinkSimple,
  skin: Palette,
  settings: Gear,
} as const;

type DashboardMobileNavProps = {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
};

export function DashboardMobileNav({
  activeTab,
  onTabChange,
}: DashboardMobileNavProps) {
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
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex min-w-[4.5rem] flex-col items-center gap-1 rounded-clad-md px-3 py-2 text-[11px] font-medium transition-colors",
                isActive ? "text-clad-accent" : "text-clad-ink-muted",
              )}
            >
              <Icon className="h-5 w-5" weight={isActive ? "duotone" : "regular"} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
