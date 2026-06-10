import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth-utils";
import { getProfileForUser } from "@/lib/services/profile";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  const profile = await getProfileForUser(session.user.id);

  if (!profile) {
    redirect("/onboarding");
  }

  return <div className="min-h-dvh">{children}</div>;
}
