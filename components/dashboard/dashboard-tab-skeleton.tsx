import { AudienceSkeleton } from "@/components/dashboard/skeletons/audience-skeleton";
import { BillingSkeleton } from "@/components/dashboard/skeletons/billing-skeleton";
import { InsightSkeleton } from "@/components/dashboard/skeletons/insight-skeleton";
import { MyLinkSkeleton } from "@/components/dashboard/skeletons/mylink-skeleton";
import { SettingsSkeleton } from "@/components/dashboard/skeletons/settings-skeleton";
import type { DashboardTab } from "@/lib/dashboard/nav";

export function DashboardTabSkeleton({ tab }: { tab: DashboardTab }) {
  switch (tab) {
    case "audience":
      return <AudienceSkeleton />;
    case "insight":
      return <InsightSkeleton />;
    case "billing":
      return <BillingSkeleton />;
    case "settings":
      return <SettingsSkeleton />;
    case "mylink":
    default:
      return <MyLinkSkeleton />;
  }
}
