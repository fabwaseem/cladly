"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  FEATURED_SKINS,
  FEATURES,
  SIGNUP_HREF,
  STATS,
} from "@/lib/landing/cinematic/constants";
import { skinDemoHref } from "@/lib/skins/demo-profiles";

import { ArrowUpRight, LogoMark } from "./icons";
import { Eyebrow, TagChip } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

export function SkinsSection() {
  return (
    <section id="skins" className="cinema-portfolio">
      <div className="shell cinema-section__shell">
        <Reveal style="fade-up" className="cinema-portfolio__eyebrow-wrap">
          <Eyebrow bordered>Skins</Eyebrow>
        </Reveal>
        <LineReveal
          delay={120}
          className="cinema-section__title cinema-section__title--center cinema-portfolio__title"
          lines={["Looks that match your work"]}
        />

        <ul className="cinema-portfolio__grid">
          {FEATURED_SKINS.map((item, index) => (
            <SkinCard key={item.id} item={item} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function SkinCard({
  item,
  index,
}: {
  item: (typeof FEATURED_SKINS)[number];
  index: number;
}) {
  const demoHref = skinDemoHref(item.id) ?? "#skins";

  return (
    <Reveal delay={index * 90} style="fade-up" className="cinema-portfolio__card-wrap">
      <Link href={demoHref} className="cinema-portfolio__link">
        <article className="cinema-portfolio__card">
          <div className="cinema-portfolio__meta">
            <span>
              {item.category} — {item.year}
            </span>
            <span className="cinema-portfolio__badge">
              <ArrowUpRight />
            </span>
          </div>
          <div className="cinema-portfolio__mark" aria-hidden>
            <LogoMark className="text-[4.5rem] opacity-90" />
          </div>
          <div className="cinema-portfolio__bottom">
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <div className="cinema-portfolio__tags">
              {item.tags.map((tag) => (
                <TagChip key={tag}>{tag}</TagChip>
              ))}
            </div>
          </div>
        </article>
      </Link>
    </Reveal>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="cinema-services">
      <div className="shell cinema-section__shell">
        <Reveal style="fade-up">
          <Eyebrow>Features</Eyebrow>
        </Reveal>
        <LineReveal
          delay={120}
          className="cinema-section__title cinema-services__title"
          lines={["Everything you need to grow from one link."]}
        />

        <ul className="cinema-services__list">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 80} style="fade-up">
              <li className="cinema-services__row-wrap">
                <div className="cinema-services__row-link">
                  <div className="cinema-services__row">
                    <span className="cinema-services__index">
                      {(index + 1).toString().padStart(2, "0")}
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                    <span className="cinema-services__badge">
                      <ArrowUpRight />
                    </span>
                  </div>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function useCountUp(
  value: number,
  suffix: string,
  options?: { prefix?: string; display?: string },
) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(options?.display ?? "0");

  useEffect(() => {
    if (options?.display) {
      setDisplay(options.display);
      return;
    }

    const el = ref.current;
    if (!el) return;

    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const duration = 1100;

        function step(now: number) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - progress) ** 3;
          setDisplay(String(Math.round(eased * value)));
          if (progress < 1) {
            rafId = requestAnimationFrame(step);
          }
        }

        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [options?.display, value]);

  return (
    <span ref={ref}>
      {options?.prefix ?? ""}
      {display}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section className="cinema-stats-wrap">
      <div className="shell cinema-section__shell">
        <Reveal style="fade-up-scale" className="cinema-stats">
          <Eyebrow tone="light">By the numbers</Eyebrow>
          <LineReveal
            delay={120}
            className="cinema-section__title cinema-stats__title"
            lines={["Built for creators who outgrow a link list."]}
          />
          <ul className="cinema-stats__grid">
            {STATS.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 90} style="fade-up">
                <li className="cinema-stats__item">
                  <div className="cinema-stats__number">
                    <StatNumber stat={stat} />
                  </div>
                  <p>{stat.label}</p>
                </li>
              </Reveal>
            ))}
          </ul>
          <div className="cinema-stats__cta">
            <Link href={SIGNUP_HREF} className="cinema-stats__cta-link">
              Create your page — free →
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function StatNumber({
  stat,
}: {
  stat: (typeof STATS)[number];
}) {
  return useCountUp(stat.value, stat.suffix, {
    prefix: "prefix" in stat ? stat.prefix : undefined,
    display: "display" in stat ? stat.display : undefined,
  });
}

export const PortfolioSection = SkinsSection;
export const ServicesSection = FeaturesSection;
