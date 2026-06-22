import { CinematicLanding } from "@/components/landing/cinematic/cinematic-landing";

export function LandingPage({
  aiEnabled = true,
  billingEnabled = true,
}: {
  aiEnabled?: boolean;
  billingEnabled?: boolean;
}) {
  return (
    <CinematicLanding aiEnabled={aiEnabled} billingEnabled={billingEnabled} />
  );
}
