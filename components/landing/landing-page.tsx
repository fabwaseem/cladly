import { Cta } from "@/components/landing/cta";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { InsightsShowcase } from "@/components/landing/insights-showcase";
import { Navbar } from "@/components/landing/navbar";
import { PlatformMarquee } from "@/components/landing/platform-marquee";
import { Pricing } from "@/components/landing/pricing";
import { SkinsPreview } from "@/components/landing/skins-preview";
import { Testimonials } from "@/components/landing/testimonials";

export function LandingPage() {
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
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
