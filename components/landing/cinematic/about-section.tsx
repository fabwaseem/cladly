"use client";

import {
  ABOUT_HIGHLIGHTS,
  ABOUT_STATEMENT,
  SIGNUP_HREF,
} from "@/lib/landing/cinematic/constants";

import { Eyebrow, PillButton } from "./ui/primitives";
import { LineReveal, Reveal, StaggerGroup, StaggerItem, WordReveal } from "./ui/reveal";

export function AboutSection() {
  return (
    <section id="about" className="cinema-about">
      <div className="shell cinema-section__shell">
        <div className="cinema-about__layout">
          <div className="cinema-about__copy">
            <Reveal style="fade-up">
              <Eyebrow>Why Cladly</Eyebrow>
            </Reveal>
            <Reveal delay={90} style="fade-up">
              <p className="cinema-about__lede">
                One beautiful page for your content, socials, and everything people should
                discover.
              </p>
            </Reveal>
            <WordReveal
              delay={140}
              className="cinema-about__statement"
              text={ABOUT_STATEMENT.lead}
              mutedText={ABOUT_STATEMENT.muted}
            />
          </div>

          <div className="cinema-about__aside">
            <ul className="cinema-about__highlights">
              {ABOUT_HIGHLIGHTS.map((item, index) => (
                <li key={item.label}>
                  <Reveal delay={120 + index * 90} style="fade-up" className="cinema-about__highlight">
                    <span className="cinema-about__highlight-value">{item.value}</span>
                    <span className="cinema-about__highlight-label">{item.label}</span>
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal delay={380} style="fade-up" className="cinema-about__cta">
              <PillButton variant="dark" arrow="right" href={SIGNUP_HREF}>
                Create your page — free
              </PillButton>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreateBand() {
  return (
    <section className="cinema-create-band" aria-label="One link everywhere">
      <StaggerGroup className="shell cinema-create-band__wrap">
        <div className="cinema-create-band__phrase">
          <StaggerItem index={0}>
            <span className="cinema-create-band__chip cinema-create-band__chip--soft">One</span>
          </StaggerItem>
          <StaggerItem index={1}>
            <span className="cinema-create-band__chip cinema-create-band__chip--accent">link</span>
          </StaggerItem>
          <StaggerItem index={2}>
            <span className="cinema-create-band__connector" aria-hidden>
              <ArrowRightIcon />
            </span>
          </StaggerItem>
          <StaggerItem index={3}>
            <span className="cinema-create-band__chip cinema-create-band__chip--soft">Everywhere</span>
          </StaggerItem>
        </div>
      </StaggerGroup>
    </section>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      className="h-5 w-5"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
