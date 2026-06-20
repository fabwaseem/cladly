"use client";

import Link from "next/link";
import { CaretDown } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import type { TocItem } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

type BlogTocProps = {
  items: TocItem[];
  className?: string;
};

export function BlogToc({ items, className }: BlogTocProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const heading of headings) {
      observer.observe(heading);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const list = (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={cn(
              "block text-sm leading-snug transition-colors",
              item.level === 3 && "pl-3",
              activeId === item.id
                ? "font-medium text-clad-accent"
                : "text-clad-ink-muted hover:text-clad-ink",
            )}
            onClick={() => setMobileOpen(false)}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className={cn("lg:hidden", className)}>
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex w-full items-center justify-between rounded-clad-md border border-clad-border bg-clad-surface px-4 py-3 text-sm font-medium text-clad-ink"
          aria-expanded={mobileOpen}
        >
          Table of contents
          <CaretDown
            className={cn(
              "h-4 w-4 transition-transform",
              mobileOpen && "rotate-180",
            )}
            weight="bold"
          />
        </button>
        {mobileOpen && (
          <nav
            aria-label="Table of contents"
            className="mt-3 rounded-clad-md border border-clad-border bg-clad-surface p-4"
          >
            {list}
          </nav>
        )}
      </div>

      <nav
        aria-label="Table of contents"
        className={cn("hidden lg:block", className)}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
          On this page
        </p>
        <div className="sticky top-28 mt-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
          {list}
        </div>
      </nav>
    </>
  );
}
