"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type CustomizerTabId =
  | "colors"
  | "typography"
  | "layout"
  | "background"
  | "skin"
  | "ai";

const TAB_LABELS: Record<CustomizerTabId, string> = {
  colors: "Colors",
  typography: "Typography",
  layout: "Layout",
  background: "Background",
  skin: "Skin",
  ai: "AI",
};

type CustomizerTabNavProps = {
  tabs: readonly CustomizerTabId[];
  activeTab: CustomizerTabId;
  onChange: (tab: CustomizerTabId) => void;
};

function useHorizontalScrollHints() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hints, setHints] = useState({ left: false, right: false });

  const updateHints = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const overflow = scrollWidth - clientWidth > 4;

    setHints({
      left: overflow && scrollLeft > 4,
      right: overflow && scrollLeft + clientWidth < scrollWidth - 4,
    });
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateHints();

    const observer = new ResizeObserver(updateHints);
    observer.observe(el);
    el.addEventListener("scroll", updateHints, { passive: true });

    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", updateHints);
    };
  }, [updateHints]);

  const scrollBy = useCallback((direction: -1 | 1) => {
    scrollRef.current?.scrollBy({
      left: direction * 140,
      behavior: "smooth",
    });
  }, []);

  return { scrollRef, hints, updateHints, scrollBy };
}

export function CustomizerTabNav({
  tabs,
  activeTab,
  onChange,
}: CustomizerTabNavProps) {
  const { scrollRef, hints, updateHints, scrollBy } = useHorizontalScrollHints();

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const activeButton = el.querySelector<HTMLElement>(
      `[data-customizer-tab="${activeTab}"]`,
    );
    activeButton?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });

    requestAnimationFrame(updateHints);
  }, [activeTab, scrollRef, updateHints, tabs]);

  return (
    <nav aria-label="Customize sections" className="min-w-0">
      <div className="relative sm:static">
        {hints.left ? (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-9 bg-gradient-to-r from-clad-surface via-clad-surface/80 to-transparent sm:hidden"
              aria-hidden
            />
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Scroll customize tabs left"
              className="absolute left-0 top-1/2 z-20 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink-muted shadow-sm transition-colors hover:text-clad-ink sm:hidden"
            >
              <CaretLeft className="size-4" weight="bold" />
            </button>
          </>
        ) : null}

        {hints.right ? (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-9 bg-gradient-to-l from-clad-surface via-clad-surface/80 to-transparent sm:hidden"
              aria-hidden
            />
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Scroll customize tabs right"
              className="absolute right-0 top-1/2 z-20 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink-muted shadow-sm transition-colors hover:text-clad-ink sm:hidden"
            >
              <CaretRight className="size-4" weight="bold" />
            </button>
          </>
        ) : null}

        <div
          ref={scrollRef}
          className="flex gap-0.5 overflow-x-auto border-b border-clad-border pb-px scrollbar-none sm:flex-col sm:gap-0.5 sm:overflow-visible sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4"
        >
          {tabs.map((id) => {
            const selected = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                data-customizer-tab={id}
                onClick={() => onChange(id)}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "shrink-0 px-3 py-2.5 text-left text-sm transition-colors sm:w-full sm:rounded-clad-md sm:py-2",
                  selected
                    ? "border-b-2 border-clad-accent font-medium text-clad-ink sm:border-b-0 sm:bg-clad-surface-2 sm:ring-1 sm:ring-clad-border"
                    : "border-b-2 border-transparent text-clad-ink-muted hover:text-clad-ink sm:border-b-0 sm:hover:bg-clad-surface/60",
                )}
              >
                {TAB_LABELS[id]}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
