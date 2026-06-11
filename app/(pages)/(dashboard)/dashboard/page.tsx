"use client";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { MyLinkView } from "@/components/dashboard/views/mylink-view";

export default function DashboardPage() {
  const profile = useDashboardProfile();
  return <MyLinkView profile={profile} />;
}
