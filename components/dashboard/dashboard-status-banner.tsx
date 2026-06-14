"use client";

import { AdminPanelBanner } from "@/components/dashboard/admin-panel-banner";
import { ImpersonationBanner } from "@/components/dashboard/impersonation-banner";
import { useAuth } from "@/lib/hooks/use-auth";

export function DashboardStatusBanner() {
  const { session } = useAuth();
  const isImpersonating = Boolean(session?.session.impersonatedBy);

  if (isImpersonating) {
    return <ImpersonationBanner />;
  }

  return <AdminPanelBanner />;
}
