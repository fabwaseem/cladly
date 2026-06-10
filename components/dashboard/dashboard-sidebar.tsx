"use client";

import {
  Article,
  Gear,
  LinkSimple,
  Palette,
} from "@phosphor-icons/react";

import { Logo } from "@/components/common/logo";
import { dashboardNav, type DashboardTab } from "@/lib/dashboard/mock-data";
import { cn } from "@/lib/utils";

const navIcons = {
  page: Article,
  links: LinkSimple,
  skin: Palette,
  settings: Gear,
} as const;

type DashboardSidebarProps = {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  className?: string;
};

export function DashboardSidebar({
  activeTab,
  onTabChange,
  className,
}: DashboardSidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 flex h-dvh w-[260px] flex-col border-r border-clad-border bg-clad-surface-2 px-4 py-6",
        className,
      )}
    >
      <Logo size="sm" className="mb-8 px-1" />

      <nav className="flex flex-1 flex-col gap-1" aria-label="Dashboard">
        {dashboardNav.map((item) => {
          const Icon = navIcons[item.id];
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-clad-md px-3.5 py-2.5 text-left text-sm font-medium transition-all",
                isActive
                  ? "bg-clad-surface text-clad-ink shadow-[0_2px_8px_var(--clad-shadow-layer)]"
                  : "text-clad-ink-muted hover:bg-clad-surface/60 hover:text-clad-ink",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" weight={isActive ? "duotone" : "regular"} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <p className="px-2 font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
        Editor · preview
      </p>
    </aside>
  );
}
