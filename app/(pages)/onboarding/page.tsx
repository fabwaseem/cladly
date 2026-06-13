import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { isBillingEnabled } from "@/lib/billing/config";
import { getTrialPeriodDays, isStripeConfigured } from "@/lib/billing/stripe";
import { requireUser } from "@/lib/auth-utils";
import { getProfileForUser } from "@/lib/services/profile";

export const metadata: Metadata = {
  title: "Set up your page",
  description:
    "Claim your cladly.bio link, pick your profession, and publish your link-in-bio page.",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const session = await requireUser();
  const profile = await getProfileForUser(session.user.id);

  if (profile) {
    redirect("/dashboard");
  }

  return (
    <OnboardingFlow
      defaultName={session.user.name ?? ""}
      showPricingStep={isBillingEnabled() && isStripeConfigured()}
      trialDays={getTrialPeriodDays() ?? 0}
    />
  );
}
