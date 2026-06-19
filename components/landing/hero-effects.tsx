"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("@/components/landing/hero-scene"), {
  ssr: false,
});

function HeroSceneLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const activate = () => setReady(true);

    const idleId = window.requestIdleCallback?.(activate, { timeout: 5000 });
    const timeoutId = window.setTimeout(activate, 4000);

    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!ready) return null;

  return <HeroScene />;
}

export function HeroEffects() {
  return (
    <>
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />

      <div
        className="pointer-events-none absolute inset-0 hidden opacity-[0.42] mask-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_20%,black_75%)] sm:block"
        aria-hidden
      >
        <HeroSceneLoader />
      </div>
    </>
  );
}
