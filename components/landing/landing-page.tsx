import dynamic from "next/dynamic";

import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { PlatformMarquee } from "@/components/landing/platform-marquee";

const Features = dynamic(() =>
  import("@/components/landing/features").then((m) => ({ default: m.Features })),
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
const Testimonials = dynamic(() =>
  import("@/components/landing/testimonials").then((m) => ({
    default: m.Testimonials,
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

export function LandingPage({ aiEnabled = true }: { aiEnabled?: boolean }) {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <PlatformMarquee />
        <Features />
        <SkinsPreview />
        <HowItWorks />
        <InsightsShowcase />
        <Testimonials />
        <Pricing aiEnabled={aiEnabled} />
        <Faq aiEnabled={aiEnabled} />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
