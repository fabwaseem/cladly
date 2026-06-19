import { PaddleProvider } from "@/components/billing/paddle-provider";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PaddleProvider>{children}</PaddleProvider>;
}
