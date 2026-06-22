import { PaddleProvider } from "@/components/billing/paddle-provider";
import { OnboardingLayoutWrapper } from "@/components/onboarding/onboarding-layout-wrapper";

import "@/app/styles/skins.css";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PaddleProvider>
      <OnboardingLayoutWrapper>{children}</OnboardingLayoutWrapper>
    </PaddleProvider>
  );
}
