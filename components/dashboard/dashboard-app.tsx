"use client";

import { useState } from "react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { LinksView } from "@/components/dashboard/views/links-view";
import { PageView } from "@/components/dashboard/views/page-view";
import { SettingsView } from "@/components/dashboard/views/settings-view";
import { SkinView } from "@/components/dashboard/views/skin-view";
import { type DashboardTab } from "@/lib/dashboard/mock-data";

const views = {
  page: PageView,
  links: LinksView,
  skin: SkinView,
  settings: SettingsView,
} as const;

export function DashboardApp() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("page");
  const ActiveView = views[activeTab];

  return (
    <div className="min-h-dvh bg-clad-canvas">
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        className="hidden md:flex"
      />

      <div className="flex min-h-dvh min-w-0 flex-col pb-20 md:pl-[260px] md:pb-0">
        <DashboardHeader activeTab={activeTab} onTabChange={setActiveTab} />

        <main className="relative flex-1 clad-hero-glow">
          <div className="px-6 py-8 md:px-8 md:py-10">
            <ActiveView />
          </div>
        </main>
      </div>

      <DashboardMobileNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
