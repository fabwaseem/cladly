"use client";

import { useEffect, useRef } from "react";

type TrackedUrl = {
  blockId: string;
  url: string;
};

function normalizeHref(href: string): string {
  return href.replace(/\/+$/, "").toLowerCase();
}

/**
 * Invisible click tracker for public bio pages. Uses event delegation so
 * skins keep rendering plain anchors — no per-skin wiring needed.
 */
export function BioClickTracker({
  urls,
  username,
  token,
}: {
  urls: TrackedUrl[];
  username: string;
  token: string;
}) {
  const urlsRef = useRef(urls);

  useEffect(() => {
    urlsRef.current = urls;
  }, [urls]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor?.href) return;

      const href = normalizeHref(anchor.href);
      const match = urlsRef.current.find(
        (item) => normalizeHref(item.url) === href,
      );
      if (!match) return;

      const payload = JSON.stringify({
        blockId: match.blockId,
        url: match.url,
        username,
        token,
      });

      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/track/click",
          new Blob([payload], { type: "application/json" }),
        );
      } else {
        void fetch("/api/track/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [username, token]);

  return null;
}
