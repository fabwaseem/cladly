"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

type SpringStyle = {
  transform?: string;
  translateX?: number;
  translateY?: number;
  opacity?: number;
  rotate?: number;
};

type HoverSpringProps = {
  children: ReactNode;
  className?: string;
  from?: SpringStyle;
  to?: SpringStyle;
  tension?: number;
  friction?: number;
  trigger?: "self" | "parent";
};

function canHover() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;
}

export function HoverSpring({
  children,
  className,
  from = {},
  to = {},
  tension = 320,
  friction = 18,
  trigger = "self",
}: HoverSpringProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useRef({ x: 0, v: 0, target: 0, raf: 0 });
  const hoverEnabled = useRef(canHover());

  const animate = useCallback(() => {
    const s = state.current;
    const dt = 1 / 60;
    const accel = tension * (s.target - s.x) - friction * s.v;
    s.v += accel * dt;
    s.x += s.v * dt;

    const el = ref.current;
    if (el) {
      const progress = s.x;
      const style: Record<string, string | number> = {};
      for (const key of Object.keys(to) as (keyof SpringStyle)[]) {
        const fromVal = from[key];
        const toVal = to[key];
        if (typeof fromVal === "number" && typeof toVal === "number") {
          style[key as string] = fromVal + (toVal - fromVal) * progress;
        }
      }
      if (to.transform && typeof to.transform === "string") {
        const fromScale = (from.transform as string)?.match(/scale\(([\d.]+)\)/)?.[1] ?? "1";
        const toScale = to.transform.match(/scale\(([\d.]+)\)/)?.[1] ?? "1";
        const scale =
          parseFloat(fromScale) +
          (parseFloat(toScale) - parseFloat(fromScale)) * progress;
        style.transform = `scale(${scale})`;
      }
      if (to.translateY !== undefined || from.translateY !== undefined) {
        const fy = (from.translateY as number) ?? 0;
        const ty = (to.translateY as number) ?? 0;
        style.transform = `translateY(${fy + (ty - fy) * progress}px)`;
      }
      if (to.translateX !== undefined || from.translateX !== undefined) {
        const fx = (from.translateX as number) ?? 0;
        const tx = (to.translateX as number) ?? 0;
        const ty = (from.translateY as number) ?? 0;
        const tty = (to.translateY as number) ?? 0;
        style.transform = `translate(${fx + (tx - fx) * progress}px, ${ty + (tty - ty) * progress}px)`;
      }
      if (to.opacity !== undefined || from.opacity !== undefined) {
        const fo = (from.opacity as number) ?? 1;
        const toOp = (to.opacity as number) ?? 1;
        style.opacity = fo + (toOp - fo) * progress;
      }
      if (to.rotate !== undefined || from.rotate !== undefined) {
        const fr = (from.rotate as number) ?? 0;
        const tr = (to.rotate as number) ?? 0;
        style.transform = `rotate(${fr + (tr - fr) * progress}deg)`;
      }
      Object.assign(el.style, style);
    }

    if (Math.abs(s.target - s.x) > 0.001 || Math.abs(s.v) > 0.001) {
      s.raf = requestAnimationFrame(animate);
    }
  }, [from, to, tension, friction]);

  const setTarget = useCallback(
    (target: number) => {
      if (!hoverEnabled.current) return;
      state.current.target = target;
      cancelAnimationFrame(state.current.raf);
      state.current.raf = requestAnimationFrame(animate);
    },
    [animate],
  );

  useEffect(() => () => cancelAnimationFrame(state.current.raf), []);

  const handlers =
    trigger === "self"
      ? {
          onMouseEnter: () => setTarget(1),
          onMouseLeave: () => setTarget(0),
        }
      : {};

  return (
    <span
      ref={ref}
      className={cn("cinema-hover-spring inline-flex", className)}
      {...handlers}
      data-hover-spring={trigger === "parent" ? "child" : undefined}
    >
      {children}
    </span>
  );
}

export function useParentHoverSpring(
  ref: React.RefObject<HTMLElement | null>,
  setTarget: (v: number) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover()) return;
    const enter = () => setTarget(1);
    const leave = () => setTarget(0);
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
    };
  }, [ref, setTarget]);
}
