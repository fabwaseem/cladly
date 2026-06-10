"use client";

import { CircleNotch } from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardProfileProvider } from "@/components/dashboard/dashboard-profile-context";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { dashboardContentClassName } from "@/lib/dashboard/layout";
import { getDashboardTabFromPath } from "@/lib/dashboard/nav";
import { useProfile } from "@/lib/hooks/use-profile";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = getDashboardTabFromPath(pathname);
  const { data: profile, isPending } = useProfile();

  useEffect(() => {
    if (!isPending && profile === null) {
      router.replace("/onboarding");
    }
  }, [isPending, profile, router]);

  return (
    <div className="min-h-dvh bg-clad-canvas">
      <DashboardSidebar activeTab={activeTab} className="hidden md:flex" />

      <div className="flex min-h-dvh min-w-0 flex-col pb-20 md:pb-0 md:pl-[260px]">
        <DashboardHeader activeTab={activeTab} profile={profile ?? null} />

        <main className="relative flex-1 clad-hero-glow">
          <div className={cn("px-6 py-8 md:px-8 md:py-10", dashboardContentClassName)}>
            {isPending || !profile ? (
              <div className="flex min-h-[50vh] items-center justify-center">
                <CircleNotch className="h-8 w-8 animate-spin text-clad-accent" />
              </div>
            ) : (
              <DashboardProfileProvider profile={profile}>
                {children}
              </DashboardProfileProvider>
            )}
          </div>
        </main>
      </div>

      <DashboardMobileNav activeTab={activeTab} />
    </div>
  );
}
