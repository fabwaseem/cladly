"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode, type RefObject } from "react";

import { cn } from "@/lib/utils";

import { useLanding } from "../landing-provider";

const REVEAL_IO: IntersectionObserverInit = {
  threshold: 0.08,
  rootMargin: "0px 0px -4% 0px",
};

function isInView(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  return rect.top < viewHeight * 0.94 && rect.bottom > viewHeight * 0.06;
}

function shouldReveal(el: HTMLElement) {
  if (el.dataset.visible === "true") return false;
  return isInView(el);
}

function scheduleReveal(el: HTMLElement) {
  if (el.dataset.visible === "true") return;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.dataset.visible = "true";
    });
  });
}

function useRevealVisible(
  ref: RefObject<HTMLElement | null>,
  animateOnMount: boolean,
  once: boolean,
) {
  const { subscribeScroll } = useLanding();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (animateOnMount) {
      scheduleReveal(el);
      return;
    }

    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (!shouldReveal(el)) return;
      scheduleReveal(el);
      if (once) observer?.disconnect();
    };

    const frame = requestAnimationFrame(reveal);

    observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) reveal();
    }, REVEAL_IO);
    observer.observe(el);

    const unsubscribe = subscribeScroll(reveal);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      unsubscribe();
    };
  }, [animateOnMount, once, ref, subscribeScroll]);
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Animate in on mount (hero, above-the-fold). */
  animateOnMount?: boolean;
  /** @deprecated Use animateOnMount */
  ready?: boolean;
  style?: "fade-up" | "fade-up-scale" | "fade";
  once?: boolean;
};

export function Reveal({
  children,
  className,
  delay = 0,
  animateOnMount = false,
  ready = false,
  style = "fade-up",
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealVisible(ref, animateOnMount || ready, once);

  return (
    <div
      ref={ref}
      className={cn("cinema-reveal", `cinema-reveal--${style}`, className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

type LineRevealProps = {
  lines: string[];
  className?: string;
  delay?: number;
  lineStagger?: number;
  animateOnMount?: boolean;
  /** @deprecated Use animateOnMount */
  ready?: boolean;
  as?: "h1" | "h2" | "h3" | "p";
};

export function LineReveal({
  lines,
  className,
  delay = 0,
  lineStagger = 120,
  animateOnMount = false,
  ready = false,
  as: Component = "h2",
}: LineRevealProps) {
  const ref = useRef<HTMLElement>(null);
  useRevealVisible(ref, animateOnMount || ready, true);

  return (
    <Component
      ref={ref as never}
      className={cn("cinema-line-reveal", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {lines.map((line, i) => (
        <span
          key={`${line}-${i}`}
          className="cinema-line-reveal__line"
          style={
            { "--line-index": i, "--line-stagger": `${lineStagger}ms` } as CSSProperties
          }
        >
          <span className="cinema-line-reveal__inner">{line}</span>
        </span>
      ))}
    </Component>
  );
}

type WordRevealProps = {
  text: string;
  mutedText?: string;
  className?: string;
  wordStagger?: number;
  delay?: number;
};

export function WordReveal({
  text,
  mutedText,
  className,
  wordStagger = 35,
  delay = 0,
}: WordRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.split(" ");

  useRevealVisible(ref, false, true);

  return (
    <h2
      ref={ref}
      className={cn("cinema-word-reveal", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="cinema-word-reveal__word"
          style={
            {
              "--word-index": i,
              "--word-stagger": `${wordStagger}ms`,
            } as CSSProperties
          }
        >
          {word}
        </span>
      ))}
      {mutedText
        ? mutedText.split(" ").map((word, i) => (
            <span
              key={`m-${word}-${i}`}
              className="cinema-word-reveal__word cinema-word-reveal__word--muted"
              style={
                {
                  "--word-index": words.length + i,
                  "--word-stagger": `${wordStagger}ms`,
                } as CSSProperties
              }
            >
              {word}
            </span>
          ))
        : null}
    </h2>
  );
}

type StaggerGroupProps = {
  children: ReactNode;
  className?: string;
  style?: "fade-up" | "fade-up-scale" | "fade";
};

export function StaggerGroup({
  children,
  className,
  style = "fade-up",
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealVisible(ref, false, true);

  return (
    <div
      ref={ref}
      className={cn("cinema-stagger-group", `cinema-stagger-group--${style}`, className)}
    >
      {children}
    </div>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  index?: number;
};

export function StaggerItem({ children, className, index = 0 }: StaggerItemProps) {
  return (
    <div
      className={cn("cinema-stagger-item", className)}
      style={{ "--stagger-index": index } as CSSProperties}
    >
      {children}
    </div>
  );
}
