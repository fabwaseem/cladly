"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Button } from "@/components/ui/button";
import { type DashboardTab } from "@/lib/dashboard/mock-data";

const tabTitles: Record<DashboardTab, string> = {
  page: "Your page",
  links: "Your links",
  skin: "Your skin",
  settings: "Settings",
};

type DashboardHeaderProps = {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
};

export function DashboardHeader({ activeTab, onTabChange }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-clad-border bg-clad-surface px-6 md:px-8">
      <h1 className="font-display text-xl font-bold tracking-tight text-clad-ink">
        {tabTitles[activeTab]}
      </h1>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
          <ArrowSquareOut className="h-4 w-4" weight="duotone" />
          Open live page
        </Button>
        <UserMenu onTabChange={onTabChange} />
      </div>
    </header>
  );
}
