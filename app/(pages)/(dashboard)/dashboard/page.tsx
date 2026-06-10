"use client";

import { Suspense } from "react";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { MyLinkView } from "@/components/dashboard/views/mylink-view";

function MyLinkPageContent() {
  const profile = useDashboardProfile();
  return <MyLinkView profile={profile} />;
}

export default function DashboardPage() {
  return (
    <Suspense>
      <MyLinkPageContent />
    </Suspense>
  );
}
