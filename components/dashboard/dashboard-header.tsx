"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProfileDto } from "@/lib/api/types";
import { type DashboardTab } from "@/lib/dashboard/nav";

const tabTitles: Record<DashboardTab, string> = {
  page: "Your page",
  links: "Your links",
  skin: "Your skin",
  settings: "Settings",
};

type DashboardHeaderProps = {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  profile: ProfileDto | null;
};

export function DashboardHeader({
  activeTab,
  onTabChange,
  profile,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-clad-border bg-clad-surface px-6 md:px-8">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-clad-ink">
          {tabTitles[activeTab]}
        </h1>
        {profile ? (
          profile.published ? (
            <Badge variant="live" dot className="hidden sm:inline-flex">
              Live
            </Badge>
          ) : (
            <Badge variant="draft" className="hidden sm:inline-flex">
              Draft
            </Badge>
          )
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        {profile ? (
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex" asChild>
            <a
              href={`/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ArrowSquareOut className="h-4 w-4" weight="duotone" />
              Open live page
            </a>
          </Button>
        ) : null}
        <UserMenu onTabChange={onTabChange} />
      </div>
    </header>
  );
}
