"use client";

import {
  HERO_EYEBROW,
  HERO_LINES,
} from "@/lib/landing/cinematic/constants";
import { siteConfig } from "@/lib/seo/site";

import { HeroBento } from "./hero-bento";
import { HeroClaimLink } from "./hero-claim-link";
import { useLanding } from "./landing-provider";
import { LiquidReveal } from "./liquid-reveal";
import { LineReveal, Reveal } from "./ui/reveal";

export function HeroSection() {
  const { ready } = useLanding();

  return (
    <section id="home" className="cinema-hero">
      <LiquidReveal />
      <div className="cinema-hero__vignette" aria-hidden />

      <div className="cinema-hero__grid shell">
        <div className="cinema-hero__main">
          <Reveal ready={ready} delay={200} style="fade-up">
            <p className="cinema-hero__eyebrow">
              <span className="cinema-hero__eyebrow-dot" aria-hidden />
              {HERO_EYEBROW}
            </p>
          </Reveal>

          <LineReveal
            ready={ready}
            delay={250}
            lineStagger={120}
            className="cinema-hero__title"
            lines={HERO_LINES}
          />

          <Reveal ready={ready} delay={520} style="fade-up">
            <p className="cinema-hero__lede">{siteConfig.description}</p>
          </Reveal>



          <Reveal ready={ready} delay={750} style="fade-up" className="cinema-hero__ctas">
            <HeroClaimLink />
          </Reveal>
        </div>

        <Reveal ready={ready} delay={500} style="fade-up-scale" className="cinema-hero__aside">
          <HeroBento ready={ready} />
        </Reveal>
      </div>

      <Reveal ready={ready} delay={900} style="fade" className="cinema-hero__status shell">
        <span>Free at cladly.bio</span>
        <span className="cinema-hero__status-center">Unlimited links on every page</span>
        <span className="cinema-hero__status-scroll">
          Scroll to explore <span aria-hidden>↓</span>
        </span>
      </Reveal>
    </section>
  );
}
