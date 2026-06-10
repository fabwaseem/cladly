"use client";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { SkinView } from "@/components/dashboard/views/skin-view";

export default function DashboardSkinPage() {
  const profile = useDashboardProfile();
  return <SkinView profile={profile} />;
}
