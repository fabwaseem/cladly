"use client";

import { useEffect, useRef } from "react";

type TrackedLink = {
  id: string;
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
  links,
  username,
  token,
}: {
  links: TrackedLink[];
  username: string;
  token: string;
}) {
  const linksRef = useRef(links);
  linksRef.current = links;

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor?.href) return;

      const href = normalizeHref(anchor.href);
      const match = linksRef.current.find(
        (link) => normalizeHref(link.url) === href,
      );
      if (!match) return;

      const payload = JSON.stringify({ linkId: match.id, username, token });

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
