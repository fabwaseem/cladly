"use client";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { LinksView } from "@/components/dashboard/views/links-view";

export default function DashboardLinksPage() {
  const profile = useDashboardProfile();
  return <LinksView profile={profile} />;
}
