"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { PaddleProvider } from "@/components/billing/paddle-provider";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardStatusBanner } from "@/components/dashboard/dashboard-status-banner";
import { DashboardProfileProvider } from "@/components/dashboard/dashboard-profile-context";
import { PlanProvider } from "@/components/dashboard/plan-provider";
import { DashboardTabSkeleton } from "@/components/dashboard/dashboard-tab-skeleton";
import { DashboardTopnav } from "@/components/dashboard/dashboard-topnav";
import type { ProfileDto } from "@/lib/api/types";
import { getDashboardTabFromPath } from "@/lib/dashboard/nav";
import { useProfile } from "@/lib/hooks/use-profile";

type DashboardShellProps = {
  children: React.ReactNode;
  initialProfile: ProfileDto;
  billingEnabled?: boolean;
};

export function DashboardShell({
  children,
  initialProfile,
  billingEnabled = true,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = getDashboardTabFromPath(pathname);
  const { data: profile, isPending } = useProfile({ initialData: initialProfile });
  const activeProfile = profile ?? initialProfile;

  useEffect(() => {
    if (!isPending && profile === null) {
      router.replace("/onboarding");
    }
  }, [isPending, profile, router]);

  return (
    <PaddleProvider>
    <div className="flex min-h-dvh flex-col bg-clad-canvas">
      <div className="sticky top-0 z-50">
        <DashboardStatusBanner />
        <DashboardTopnav activeTab={activeTab} billingEnabled={billingEnabled} />
      </div>

      <main className="relative flex-1 pb-24 md:pb-0">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 md:py-8 lg:px-8">
          {activeProfile ? (
            <DashboardProfileProvider profile={activeProfile}>
              <PlanProvider>{children}</PlanProvider>
            </DashboardProfileProvider>
          ) : (
            <DashboardTabSkeleton tab={activeTab} />
          )}
        </div>
      </main>

      <DashboardMobileNav activeTab={activeTab} billingEnabled={billingEnabled} />
    </div>
    </PaddleProvider>
  );
}
