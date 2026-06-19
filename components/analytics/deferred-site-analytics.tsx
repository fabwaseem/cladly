"use client";

import { useEffect, useState } from "react";

import {
  SiteGoogleAnalytics,
  SiteTagManager,
  SiteTagManagerPageViews,
} from "@/components/analytics/site-analytics";

function useDeferredAnalytics(delayMs = 3500) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    const activate = () => setReady(true);

    const idleId = window.requestIdleCallback?.(activate, { timeout: delayMs });
    const timeoutId = window.setTimeout(activate, delayMs);
    const opts = { once: true, passive: true } as const;

    window.addEventListener("pointerdown", activate, opts);
    window.addEventListener("keydown", activate, opts);
    window.addEventListener("scroll", activate, opts);
    window.addEventListener("touchstart", activate, opts);

    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      window.clearTimeout(timeoutId);
    };
  }, [ready, delayMs]);

  return ready;
}

export function DeferredSiteTagManager() {
  const ready = useDeferredAnalytics();
  if (!ready) return null;
  return <SiteTagManager />;
}

export function DeferredSiteBodyAnalytics() {
  const ready = useDeferredAnalytics();
  if (!ready) return null;

  return (
    <>
      <SiteGoogleAnalytics />
      <SiteTagManagerPageViews />
    </>
  );
}
