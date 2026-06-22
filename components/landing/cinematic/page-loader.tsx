"use client";

import { useEffect, useRef, useState } from "react";

import { BRAND, LOADER_TAGLINE } from "@/lib/landing/cinematic/constants";

import { useLanding } from "./landing-provider";
import { LogoMark } from "./icons";

const FILL_MS = 1300;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function PageLoader() {
  const { setReady, stopScroll, startScroll } = useLanding();
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stopScroll();
    const start = performance.now();
    let raf = 0;

    function tick(now: number) {
      const t = Math.min(1, (now - start) / FILL_MS);
      setProgress(Math.round(easeInOutCubic(t) * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setExiting(true);
      }
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stopScroll]);

  useEffect(() => {
    if (!exiting) return;
    const el = rootRef.current;
    if (!el) return;

    function onEnd(e: TransitionEvent) {
      if (e.propertyName !== "transform") return;
      setReady(true);
      startScroll();
      setGone(true);
    }

    el.addEventListener("transitionend", onEnd);
    return () => el.removeEventListener("transitionend", onEnd);
  }, [exiting, setReady, startScroll]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="cinema-loader"
      data-exiting={exiting ? "true" : "false"}
      aria-hidden={exiting}
    >
      <div className="cinema-loader__content" data-exiting={exiting ? "true" : "false"}>
        <div className="cinema-loader__brand">
          <LogoMark className="text-[1.875rem] text-[var(--accent)]" />
          {BRAND}
        </div>
        <p className="cinema-loader__tagline">{LOADER_TAGLINE}</p>
      </div>
      <div className="cinema-loader__progress">
        <div className="cinema-loader__track">
          <div className="cinema-loader__fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="cinema-loader__meta">
          <span>Loading</span>
          <span className="cinema-loader__count">{progress.toString().padStart(3, "0")}</span>
        </div>
      </div>
    </div>
  );
}
