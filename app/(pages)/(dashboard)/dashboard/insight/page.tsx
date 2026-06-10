"use client";

import { ChartLineUp } from "@phosphor-icons/react";

import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function DashboardInsightPage() {
  return (
    <ComingSoon
      icon={ChartLineUp}
      title="Insight"
      description="Track views, clicks, and top-performing links with detailed analytics."
    />
  );
}
