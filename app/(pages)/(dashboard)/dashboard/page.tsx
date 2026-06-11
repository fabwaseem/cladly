"use client";

import { CircleNotch } from "@phosphor-icons/react";
import { Suspense } from "react";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile-context";
import { MyLinkView } from "@/components/dashboard/views/mylink-view";

function MyLinkPageContent() {
  const profile = useDashboardProfile();
  return <MyLinkView profile={profile} />;
}

function MyLinkPageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <CircleNotch className="h-8 w-8 animate-spin text-clad-accent" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<MyLinkPageFallback />}>
      <MyLinkPageContent />
    </Suspense>
  );
}
