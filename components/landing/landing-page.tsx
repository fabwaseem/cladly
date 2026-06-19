import dynamic from "next/dynamic";

import { Hero } from "@/components/landing/hero";

const PlatformMarquee = dynamic(() =>
  import("@/components/landing/platform-marquee").then((m) => ({
    default: m.PlatformMarquee,
  })),
);

const Features = dynamic(() =>
  import("@/components/landing/features").then((m) => ({
    default: m.Features,
  })),
);
const SkinsPreview = dynamic(() =>
  import("@/components/landing/skins-preview").then((m) => ({
    default: m.SkinsPreview,
  })),
);
const HowItWorks = dynamic(() =>
  import("@/components/landing/how-it-works").then((m) => ({
    default: m.HowItWorks,
  })),
);
const InsightsShowcase = dynamic(() =>
  import("@/components/landing/insights-showcase").then((m) => ({
    default: m.InsightsShowcase,
  })),
);

const Pricing = dynamic(() =>
  import("@/components/landing/pricing").then((m) => ({ default: m.Pricing })),
);
const Faq = dynamic(() =>
  import("@/components/landing/faq").then((m) => ({ default: m.Faq })),
);
const Cta = dynamic(() =>
  import("@/components/landing/cta").then((m) => ({ default: m.Cta })),
);

export function LandingPage({
  aiEnabled = true,
  billingEnabled = true,
}: {
  aiEnabled?: boolean;
  billingEnabled?: boolean;
}) {
  return (
    <>
      <Hero />
      <PlatformMarquee />
      <Features />
      <SkinsPreview />
      <HowItWorks />
      <InsightsShowcase />
      {billingEnabled ? <Pricing aiEnabled={aiEnabled} /> : null}
      <Faq aiEnabled={aiEnabled} />
      <Cta />
    </>
  );
}
