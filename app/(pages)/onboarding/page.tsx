import { redirect } from "next/navigation";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { requireUser } from "@/lib/auth-utils";
import { getProfileForUser } from "@/lib/services/profile";

export const metadata = {
  title: "Set up your page — Cladly",
};

export default async function OnboardingPage() {
  const session = await requireUser();
  const profile = await getProfileForUser(session.user.id);

  if (profile) {
    redirect("/dashboard");
  }

  return <OnboardingFlow defaultName={session.user.name ?? ""} />;
}
