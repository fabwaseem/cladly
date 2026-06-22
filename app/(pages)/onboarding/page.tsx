import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Suspense } from "react";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { isBillingEnabled } from "@/lib/billing/config";
import { isPaddleConfigured } from "@/lib/billing/paddle";
import { requireUser } from "@/lib/auth-utils";
import { getProfileForUser } from "@/lib/services/profile";

export const metadata: Metadata = {
  title: "Set up your page",
  description:
    "Claim your cladly.bio link, add your profiles, and publish your page.",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const session = await requireUser();
  const profile = await getProfileForUser(session.user.id);

  if (profile) {
    redirect("/dashboard");
  }

  return (
    <Suspense fallback={null}>
      <OnboardingFlow
        defaultName={session.user.name ?? ""}
        showPricingStep={isBillingEnabled() && isPaddleConfigured()}
      />
    </Suspense>
  );
}
