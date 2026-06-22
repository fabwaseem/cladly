import { PaddleProvider } from "@/components/billing/paddle-provider";

import "@/app/styles/onboarding.css";
import "@/app/styles/skins.css";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PaddleProvider>{children}</PaddleProvider>;
}
