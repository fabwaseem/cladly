"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { CursorClick, Eye, Lightning } from "@phosphor-icons/react";

import { PlatformIcon } from "@/components/icons/platform-icon";
import { FEATURED_SKINS, PLATFORMS, SIGNUP_HREF } from "@/lib/landing/cinematic/constants";
import { PRESET_PLATFORMS } from "@/lib/links/platforms";
import { cn } from "@/lib/utils";

const SKIN_SWATCHES = ["#5b4fe8", "#10b981", "#c4864a", "#d946ef"] as const;

const CHART_SERIES = {
  views: [34, 48, 42, 58, 52, 68, 61, 74, 82, 76, 92, 88],
  clicks: [22, 31, 28, 39, 35, 44, 40, 49, 55, 51, 61, 58],
  ctr: [41, 44, 43, 46, 45, 49, 47, 50, 52, 51, 54, 53],
} as const;

type MetricId = keyof typeof CHART_SERIES;

const MINI_STATS: {
  id: MetricId;
  icon: typeof Eye;
  label: string;
  value: string;
  trend: string;
}[] = [
  { id: "views", icon: Eye, label: "Views", value: "4.7k", trend: "+18%" },
  { id: "clicks", icon: CursorClick, label: "Clicks", value: "2.3k", trend: "+12%" },
  { id: "ctr", icon: Lightning, label: "CTR", value: "48%", trend: "+3%" },
];

const HERO_PLATFORMS = PRESET_PLATFORMS.filter((p) =>
  PLATFORMS.some((name) => p.name === name),
).slice(0, 8);

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function HeroBento({ ready = true }: { ready?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [metric, setMetric] = useState<MetricId>("views");
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [activeSkin, setActiveSkin] = useState(0);
  const [hoveredPlatform, setHoveredPlatform] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const chart = CHART_SERIES[metric];
  const peakIndex = chart.reduce(
    (best, value, index) => (value > chart[best] ? index : best),
    0,
  );
  const highlightedBar = activeBar ?? peakIndex;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ready || reducedMotion || paused) return;

    const interval = window.setInterval(() => {
      setActiveSkin((index) => (index + 1) % FEATURED_SKINS.length);
    }, 3200);

    return () => window.clearInterval(interval);
  }, [paused, ready, reducedMotion, visible]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return;

    let raf = 0;

    function onMove(e: PointerEvent) {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = el!.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el!.style.setProperty("--bento-tilt-x", `${-y * 5}deg`);
        el!.style.setProperty("--bento-tilt-y", `${x * 7}deg`);
      });
    }

    function onLeave() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      el!.style.setProperty("--bento-tilt-x", "0deg");
      el!.style.setProperty("--bento-tilt-y", "0deg");
    }

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion]);

  const activeSkinMeta = FEATURED_SKINS[activeSkin];

  return (
    <div
      ref={rootRef}
      className={cn("cinema-hero-bento", visible && ready && "cinema-hero-bento--visible")}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="cinema-hero-bento__glow" aria-hidden />

      <div className="cinema-hero-bento__stage">
        <div className="cinema-hero-bento__grid">
          <article className="cinema-hero-bento__tile cinema-hero-bento__tile--insight">
            <div className="cinema-hero-bento__tile-head">
              <span className="cinema-hero-bento__eyebrow">Built-in insight</span>
              <span className="cinema-hero-bento__pill" data-live="true">
                {MINI_STATS.find((s) => s.id === metric)?.trend} this week
              </span>
            </div>

            <div className="cinema-hero-bento__mini-stats" role="tablist" aria-label="Analytics metrics">
              {MINI_STATS.map((stat) => (
                <button
                  key={stat.id}
                  type="button"
                  role="tab"
                  aria-selected={metric === stat.id}
                  className={cn(
                    "cinema-hero-bento__mini-stat",
                    metric === stat.id && "cinema-hero-bento__mini-stat--active",
                  )}
                  onClick={() => {
                    setMetric(stat.id);
                    setActiveBar(null);
                  }}
                >
                  <stat.icon className="cinema-hero-bento__mini-icon" weight="bold" />
                  <span className="cinema-hero-bento__mini-value">{stat.value}</span>
                  <span className="cinema-hero-bento__mini-label">{stat.label}</span>
                </button>
              ))}
            </div>

            <div
              key={metric}
              className="cinema-hero-bento__chart"
              role="img"
              aria-label={`${metric} trend over the last 12 days`}
              onMouseLeave={() => setActiveBar(null)}
            >
              {chart.map((value, index) => {
                const day = DAY_LABELS[index % DAY_LABELS.length];
                const isActive = index === highlightedBar;

                return (
                  <button
                    key={`${metric}-${index}`}
                    type="button"
                    className={cn(
                      "cinema-hero-bento__chart-bar",
                      isActive && "cinema-hero-bento__chart-bar--active",
                      index === peakIndex && "cinema-hero-bento__chart-bar--peak",
                    )}
                    style={
                      {
                        "--bar-h": `${value}%`,
                        "--bar-i": index,
                      } as CSSProperties
                    }
                    aria-label={`${day}: ${value}% of peak ${metric}`}
                    onMouseEnter={() => setActiveBar(index)}
                    onFocus={() => setActiveBar(index)}
                  >
                    <span className="cinema-hero-bento__chart-tip">{value}%</span>
                  </button>
                );
              })}
            </div>
          </article>

          <article className="cinema-hero-bento__tile cinema-hero-bento__tile--skins">
            <span className="cinema-hero-bento__eyebrow">14 live skins</span>
            <div className="cinema-hero-bento__swatches" role="list" aria-label="Featured skins">
              {FEATURED_SKINS.map((skin, index) => (
                <button
                  key={skin.id}
                  type="button"
                  role="listitem"
                  className={cn(
                    "cinema-hero-bento__swatch",
                    activeSkin === index && "cinema-hero-bento__swatch--active",
                  )}
                  style={{ "--swatch": SKIN_SWATCHES[index] } as CSSProperties}
                  aria-label={skin.name}
                  aria-pressed={activeSkin === index}
                  onClick={() => setActiveSkin(index)}
                >
                  <span className="cinema-hero-bento__swatch-ring" aria-hidden />
                </button>
              ))}
            </div>
            <p className="cinema-hero-bento__tile-copy">
              <strong>{activeSkinMeta.name}</strong> — {activeSkinMeta.description}
            </p>
          </article>

          <article className="cinema-hero-bento__tile cinema-hero-bento__tile--platforms">
            <span className="cinema-hero-bento__eyebrow">One link</span>
            <div className="cinema-hero-bento__platforms">
              {HERO_PLATFORMS.map((platform) => (
                <button
                  key={platform.id}
                  type="button"
                  className={cn(
                    "cinema-hero-bento__platform",
                    hoveredPlatform === platform.id && "cinema-hero-bento__platform--active",
                  )}
                  aria-label={platform.name}
                  onMouseEnter={() => setHoveredPlatform(platform.id)}
                  onMouseLeave={() => setHoveredPlatform(null)}
                  onFocus={() => setHoveredPlatform(platform.id)}
                  onBlur={() => setHoveredPlatform(null)}
                >
                  <PlatformIcon platform={platform.id} className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <p className="cinema-hero-bento__tile-copy">
              {hoveredPlatform
                ? `Works on ${HERO_PLATFORMS.find((p) => p.id === hoveredPlatform)?.name ?? "every platform"}.`
                : "Every platform your audience checks."}
            </p>
          </article>

          <Link href={SIGNUP_HREF} className="cinema-hero-bento__tile cinema-hero-bento__tile--cta">
            <span className="cinema-hero-bento__cta-eyebrow">Get started</span>
            <span className="cinema-hero-bento__cta-title">Your link is free</span>
            <span className="cinema-hero-bento__cta-note">Create yours at cladly.bio →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
