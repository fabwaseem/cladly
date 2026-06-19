"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: React.ReactNode;
  /** Move the opposite way (for paired rows). */
  reverse?: boolean;
  /** Base speed in px/s. */
  speed?: number;
  /** Speed multiplier while hovered (ignored when pauseOnHover is true). */
  hoverBoost?: number;
  /** Stop scrolling while the row is hovered. */
  pauseOnHover?: boolean;
  /** Fade the edges out. */
  fade?: boolean;
  className?: string;
  /**
   * Classes for the moving track. Use a matching gap + right padding
   * (e.g. "gap-4 pr-4") so the loop seam is invisible.
   */
  trackClassName?: string;
};

/**
 * RAF-driven marquee: optionally pauses or speeds up on hover and follows the
 * page scroll direction (scrolling back up reverses the motion). Content is
 * rendered twice to create a seamless loop.
 */
export function Marquee({
  children,
  reverse = false,
  speed = 60,
  hoverBoost = 2.5,
  pauseOnHover = false,
  fade = true,
  className,
  trackClassName,
}: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const state = useRef({ offset: 0, velocity: 0, hovered: false, scrollDir: 1 });
  const halfWidthRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const measure = () => {
      halfWidthRef.current = track.scrollWidth / 2;
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(track);

    let lastScrollY = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 2) {
        state.current.scrollDir = y > lastScrollY ? 1 : -1;
        lastScrollY = y;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    let frame = 0;
    let lastTime = performance.now();

    function tick(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = state.current;
      const direction = (reverse ? -1 : 1) * s.scrollDir;
      const target =
        s.hovered && pauseOnHover
          ? 0
          : speed * (s.hovered ? hoverBoost : 1) * direction;
      s.velocity += (target - s.velocity) * Math.min(dt * 5, 1);

      const half = halfWidthRef.current;
      if (half > 0) {
        s.offset -= s.velocity * dt;
        s.offset = ((s.offset % half) - half) % half;
        track!.style.transform = `translate3d(${s.offset}px, 0, 0)`;
      }

      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
    };
  }, [reverse, speed, hoverBoost, pauseOnHover]);

  return (
    <div
      className={cn("overflow-hidden", fade && "clad-marquee-mask", className)}
      onMouseEnter={() => {
        state.current.hovered = true;
      }}
      onMouseLeave={() => {
        state.current.hovered = false;
      }}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className={cn("flex shrink-0", trackClassName)}>{children}</div>
        <div className={cn("flex shrink-0", trackClassName)} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
