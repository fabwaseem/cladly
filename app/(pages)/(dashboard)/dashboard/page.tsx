"use client";

import { PageView } from "@/components/dashboard/views/page-view";
import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";

export default function DashboardPage() {
  const profile = useDashboardProfile();
  return <PageView profile={profile} />;
}
