"use client";

import Link from "next/link";

import {
  MYLINK_PAGE_TABS,
  MYLINK_PAGE_TAB_META,
  mylinkTabHref,
  type MylinkPageTab,
} from "@/lib/dashboard/mylink-tabs";
import { cn } from "@/lib/utils";

type MylinkPageTabsProps = {
  activePage: MylinkPageTab;
};

export function MylinkPageTabs({ activePage }: MylinkPageTabsProps) {
  return (
    <nav
      aria-label="Your page sections"
      className="-mx-4 border-b border-clad-border px-4 sm:mx-0 sm:px-0"
    >
      <div className="flex gap-0.5 overflow-x-auto scrollbar-none">
        {MYLINK_PAGE_TABS.map((tab) => {
          const meta = MYLINK_PAGE_TAB_META[tab];
          const isActive = activePage === tab;

          return (
            <Link
              key={tab}
              href={mylinkTabHref(tab)}
              scroll={false}
              replace
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-clad-accent text-clad-ink"
                  : "border-transparent text-clad-ink-muted hover:text-clad-ink",
              )}
            >
              <span className="sm:hidden">{meta.mobileLabel ?? meta.label}</span>
              <span className="hidden sm:inline">{meta.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
