"use client";

import { CreditCard } from "@phosphor-icons/react";

import { ComingSoon } from "@/components/dashboard/coming-soon";

export default function DashboardBillingPage() {
  return (
    <ComingSoon
      icon={CreditCard}
      title="Billing"
      description="Manage your plan, payment methods, and invoices."
    />
  );
}
