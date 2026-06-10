import { Cta } from "@/components/landing/cta";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { SkinsPreview } from "@/components/landing/skins-preview";

export function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <SkinsPreview />
        <Pricing />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
