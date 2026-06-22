"use client";

import { Marquee } from "@/components/common/marquee";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { PRESET_PLATFORMS } from "@/lib/links/platforms";
import { HOW_IT_WORKS } from "@/lib/landing/cinematic/constants";

import { CtaSection } from "./cta-section";
import { FaqSection } from "./faq-section";
import { InsightsSection } from "./insights-section";
import { PricingSection } from "./pricing-section";
import { Eyebrow } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

const platforms = PRESET_PLATFORMS.slice(0, 22);

export function PlatformSection() {
  return (
    <section className="cinema-platform">
      <Reveal style="fade">
        <p className="cinema-platform__label shell">
          One link. Every platform your audience checks.
        </p>
        <Marquee speed={48} trackClassName="gap-3 pr-3 cinema-platform__track">
          {platforms.map((platform) => (
            <span key={platform.id} className="cinema-platform__pill">
              <PlatformIcon platform={platform.id} className="h-4 w-4" />
              {platform.name}
            </span>
          ))}
        </Marquee>
      </Reveal>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="cinema-how">
      <div className="shell cinema-section__shell cinema-section__shell--how">
        <div className="cinema-how__intro">
          <Reveal style="fade-up">
            <Eyebrow>How it works</Eyebrow>
          </Reveal>
          <LineReveal
            delay={120}
            className="cinema-section__title cinema-how__title"
            lines={["Three steps.", "Three minutes.", "You're live."]}
          />
          <Reveal delay={200} style="fade-up">
            <p className="cinema-how__lede">
              No themes to wrestle with. No code. Claim your link, drop in your profiles, and
              publish before your coffee gets cold.
            </p>
          </Reveal>
        </div>

        <ol className="cinema-how__grid">
          {HOW_IT_WORKS.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 120} style="fade-up" className="cinema-how__step">
                <span className="cinema-how__ghost" aria-hidden>
                  {step.step}
                </span>
                <span className="cinema-how__index">{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function EmbeddedSections({
  aiEnabled,
  billingEnabled,
}: {
  aiEnabled: boolean;
  billingEnabled: boolean;
}) {
  return (
    <div className="cinema-embedded">
      <InsightsSection />
      {billingEnabled ? <PricingSection aiEnabled={aiEnabled} /> : null}
      <FaqSection aiEnabled={aiEnabled} />
      <CtaSection />
    </div>
  );
}
