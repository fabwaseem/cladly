"use client";

import { CircleNotch } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { LinksView } from "@/components/dashboard/views/links-view";
import { PageView } from "@/components/dashboard/views/page-view";
import { SettingsView } from "@/components/dashboard/views/settings-view";
import { SkinView } from "@/components/dashboard/views/skin-view";
import { type DashboardTab } from "@/lib/dashboard/nav";
import { useProfile } from "@/lib/hooks/use-profile";

export function DashboardApp() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("page");
  const { data: profile, isPending } = useProfile();

  useEffect(() => {
    if (!isPending && profile === null) {
      router.replace("/onboarding");
    }
  }, [isPending, profile, router]);

  return (
    <div className="min-h-dvh bg-clad-canvas">
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        className="hidden md:flex"
      />

      <div className="flex min-h-dvh min-w-0 flex-col pb-20 md:pb-0 md:pl-[260px]">
        <DashboardHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          profile={profile ?? null}
        />

        <main className="relative flex-1 clad-hero-glow">
          <div className="px-6 py-8 md:px-8 md:py-10">
            {isPending || !profile ? (
              <div className="flex min-h-[50vh] items-center justify-center">
                <CircleNotch className="h-8 w-8 animate-spin text-clad-accent" />
              </div>
            ) : activeTab === "page" ? (
              <PageView profile={profile} />
            ) : activeTab === "links" ? (
              <LinksView profile={profile} />
            ) : activeTab === "skin" ? (
              <SkinView profile={profile} />
            ) : (
              <SettingsView profile={profile} />
            )}
          </div>
        </main>
      </div>

      <DashboardMobileNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
