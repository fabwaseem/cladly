"use client";

import { HandCoins } from "@phosphor-icons/react";

import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function DashboardEarnPage() {
  return (
    <ComingSoon
      icon={HandCoins}
      title="Earn"
      description="Sell products, accept tips, and monetize your page — all from one place."
    />
  );
}
