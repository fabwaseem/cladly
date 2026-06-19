import type { Metadata } from "next";
import { redirect } from "next/navigation";

import "@/app/styles/skins.css";
import { requireUser } from "@/lib/auth-utils";
import { getProfileForUser } from "@/lib/services/profile";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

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
