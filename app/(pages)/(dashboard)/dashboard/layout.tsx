import { requireUser } from "@/lib/auth-utils";
import { isBillingEnabled } from "@/lib/billing/config";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { getActiveProfileIdFromCookie } from "@/lib/profile/active-profile";
import { resolveOwnedProfile } from "@/lib/services/profile";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  const activeProfileId = await getActiveProfileIdFromCookie();
  const profile = await resolveOwnedProfile(session.user.id, activeProfileId);

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <DashboardShell
      initialProfile={await serializeProfile(profile)}
      billingEnabled={isBillingEnabled()}
    >
      {children}
    </DashboardShell>
  );
}
