"use client";

import { type CSSProperties } from "react";
import { CursorClick, Eye, Lightning, TrendUp } from "@phosphor-icons/react";

import { PlatformIcon } from "@/components/icons/platform-icon";
import { SIGNUP_HREF } from "@/lib/landing/cinematic/constants";

import { Eyebrow, PillButton } from "./ui/primitives";
import { LineReveal, Reveal } from "./ui/reveal";

const CHART = [38, 52, 41, 66, 58, 74, 62, 70, 88, 79, 95, 84];

const MINI_STATS = [
  { icon: Eye, label: "Views", value: "4,740", trend: "+18%" },
  { icon: CursorClick, label: "Clicks", value: "2,281", trend: "+12%" },
  { icon: Lightning, label: "CTR", value: "48.1%", trend: "+3%" },
];

const TOP_LINKS = [
  { platform: "instagram", title: "Instagram", share: 86 },
  { platform: "youtube", title: "YouTube", share: 61 },
  { platform: "custom", title: "Portfolio", share: 38 },
];

const INSIGHT_BULLETS = [
  "Find out which links earn their spot",
  "Post when your audience is actually awake",
  "Track growth by country, device, and referrer",
];

export function InsightsSection() {
  return (
    <section id="insights" className="cinema-insights">
      <div className="shell cinema-section__shell cinema-section__shell--insights">
        <div className="cinema-insights__layout">
          <Reveal delay={80} style="fade-up-scale" className="cinema-insights__preview">
            <div className="cinema-insights__preview-glow" aria-hidden />
            <div className="cinema-panel cinema-insights__mock">
              <div className="cinema-insights__mock-head">
                <div className="cinema-insights__mock-dots" aria-hidden>
                  <span />
                  <span />
                  <span />
                </div>
                <span className="cinema-insights__mock-title">Insight dashboard</span>
                <span className="cinema-insights__mock-live">Live</span>
              </div>

              <div className="cinema-insights__mini-stats">
                {MINI_STATS.map((stat, index) => (
                  <div
                    key={stat.label}
                    className="cinema-insights__mini-stat"
                    style={{ "--stat-index": index } as CSSProperties}
                  >
                    <stat.icon className="cinema-insights__mini-icon" weight="duotone" />
                    <span className="cinema-insights__mini-label">{stat.label}</span>
                    <strong>{stat.value}</strong>
                    <span className="cinema-insights__mini-trend">{stat.trend}</span>
                  </div>
                ))}
              </div>

              <div className="cinema-insights__chart">
                <div className="cinema-insights__chart-top">
                  <p className="cinema-insights__chart-label">Views · last 12 days</p>
                  <span className="cinema-insights__chart-pill">+18% vs prior</span>
                </div>
                <div className="cinema-insights__chart-bars" aria-hidden>
                  {CHART.map((value, index) => (
                    <span
                      key={index}
                      className={index === CHART.length - 3 ? "is-peak" : undefined}
                    style={
                        {
                          height: `${value}%`,
                          "--bar-index": index,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="cinema-insights__links">
                <p className="cinema-insights__links-label">Top links</p>
                {TOP_LINKS.map((link, index) => (
                  <div
                    key={link.title}
                    className="cinema-insights__link-row"
                    style={{ "--link-index": index } as CSSProperties}
                  >
                    <span className="cinema-insights__link-icon">
                      <PlatformIcon platform={link.platform} className="h-4 w-4" />
                    </span>
                    <div className="cinema-insights__link-meta">
                      <span>{link.title}</span>
                      <div className="cinema-insights__link-bar">
                        <span style={{ width: `${link.share}%` }} />
                      </div>
                    </div>
                    <span className="cinema-insights__link-share">{link.share}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="cinema-insights__copy">
            <Reveal style="fade-up">
              <Eyebrow bordered>Insight</Eyebrow>
            </Reveal>
            <LineReveal
              delay={100}
              className="cinema-section__title cinema-insights__title"
              lines={["See what's working.", "Cut what isn't."]}
            />
            <Reveal delay={220} style="fade-up">
              <p className="cinema-insights__lede">
                Every page ships with analytics — views, clicks, CTR, top links, referrers,
                devices, and peak hours. No pixels. No setup. No extra tab to check.
              </p>
            </Reveal>

            <ul className="cinema-insights__bullets">
              {INSIGHT_BULLETS.map((item, index) => (
                <li key={item}>
                  <Reveal delay={280 + index * 80} style="fade-up" className="cinema-insights__bullet">
                    <span className="cinema-insights__bullet-icon" aria-hidden>
                      <TrendUp weight="bold" />
                    </span>
                    <span>{item}</span>
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal delay={520} style="fade-up">
              <PillButton variant="dark" arrow="right" href={SIGNUP_HREF}>
                Start with analytics included
              </PillButton>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
