"use client";

import { UsersThree } from "@phosphor-icons/react";

import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function DashboardAudiencePage() {
  return (
    <ComingSoon
      icon={UsersThree}
      title="Audience"
      description="Collect emails, manage subscribers, and grow your community."
    />
  );
}
