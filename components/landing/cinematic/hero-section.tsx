"use client";

import {
  HERO_EYEBROW,
  HERO_LINES,
} from "@/lib/landing/cinematic/constants";
import { siteConfig } from "@/lib/seo/site";

import { HeroBento } from "./hero-bento";
import { HeroClaimLink } from "./hero-claim-link";
import { LiquidReveal } from "./liquid-reveal";
import { LineReveal, Reveal } from "./ui/reveal";

export function HeroSection() {
  return (
    <section id="home" className="cinema-hero">
      <LiquidReveal />
      <div className="cinema-hero__vignette" aria-hidden />

      <div className="cinema-hero__grid shell">
        <div className="cinema-hero__main">
          <Reveal animateOnMount delay={200} style="fade-up">
            <p className="cinema-hero__eyebrow">
              <span className="cinema-hero__eyebrow-dot" aria-hidden />
              {HERO_EYEBROW}
            </p>
          </Reveal>

          <LineReveal
            animateOnMount
            delay={250}
            lineStagger={120}
            className="cinema-hero__title"
            lines={HERO_LINES}
          />

          <Reveal animateOnMount delay={520} style="fade-up">
            <p className="cinema-hero__lede">{siteConfig.description}</p>
          </Reveal>

          <Reveal animateOnMount delay={750} style="fade-up" className="cinema-hero__ctas">
            <HeroClaimLink />
          </Reveal>
        </div>

        <Reveal animateOnMount delay={500} style="fade-up-scale" className="cinema-hero__aside">
          <HeroBento />
        </Reveal>
      </div>

      <Reveal animateOnMount delay={900} style="fade" className="cinema-hero__status shell">
        <span>Free at cladly.bio</span>
        <span className="cinema-hero__status-center">Unlimited links on every page</span>
        <span className="cinema-hero__status-scroll">
          Scroll to explore <span aria-hidden>↓</span>
        </span>
      </Reveal>
    </section>
  );
}
