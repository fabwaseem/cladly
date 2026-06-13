import { requireUser } from "@/lib/auth-utils";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { getActiveProfileIdFromCookie } from "@/lib/profile/active-profile";
import { resolveOwnedProfile } from "@/lib/services/profile";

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
    return null;
  }

  return (
    <DashboardShell initialProfile={await serializeProfile(profile)}>
      {children}
    </DashboardShell>
  );
}
