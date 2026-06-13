import { requireUser } from "@/lib/auth-utils";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { getProfileForUser } from "@/lib/services/profile";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  const profile = await getProfileForUser(session.user.id);

  if (!profile) {
    return null;
  }

  return (
    <DashboardShell initialProfile={await serializeProfile(profile)}>
      {children}
    </DashboardShell>
  );
}
