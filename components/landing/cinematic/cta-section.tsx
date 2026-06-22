"use client";

import { SIGNUP_HREF } from "@/lib/landing/cinematic/constants";

import { Eyebrow, PillButton } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

export function CtaSection() {
  return (
    <section className="cinema-cta">
      <div className="shell cinema-section__shell cinema-section__shell--tight">
        <Reveal style="fade-up-scale" className="cinema-panel cinema-cta__panel">
          <div className="cinema-cta__inner">
            <Reveal delay={0} style="fade-up">
              <Eyebrow tone="light">Ready when you are</Eyebrow>
            </Reveal>
            <LineReveal
              delay={100}
              className="cinema-cta__title"
              lines={["Your audience is one link away."]}
            />
            <Reveal delay={260} style="fade-up">
              <p className="cinema-cta__lede">
                Bring every profile, post, and link together in one page people actually want to
                click. Free to start — live in minutes.
              </p>
            </Reveal>
            <Reveal delay={360} style="fade-up">
              <PillButton variant="light" arrow="right" href={SIGNUP_HREF}>
                Create your page — free
              </PillButton>
            </Reveal>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
