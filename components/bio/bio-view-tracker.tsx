"use client";

import { useEffect, useRef } from "react";

/**
 * Records a profile view on mount. Client-side so views are counted even when
 * the bio page is served from static/CDN cache.
 */
export function BioViewTracker({
  username,
  token,
}: {
  username: string;
  token: string;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    const payload = JSON.stringify({ username, token });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/track/view",
        new Blob([payload], { type: "application/json" }),
      );
      return;
    }

    void fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  }, [username, token]);

  return null;
}
