"use client";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { SettingsView } from "@/components/dashboard/views/settings-view";

export default function DashboardSettingsPage() {
  const profile = useDashboardProfile();
  return <SettingsView profile={profile} />;
}
