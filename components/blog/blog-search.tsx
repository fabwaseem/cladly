"use client";

import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";

import type { BlogPostSummary } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

type BlogSearchProps = {
  posts: BlogPostSummary[];
  className?: string;
};

type FuseResult = {
  item: BlogPostSummary;
};

export function BlogSearch({ posts, className }: BlogSearchProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [fuse, setFuse] = useState<{
    search: (q: string) => FuseResult[];
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    void import("fuse.js").then(({ default: Fuse }) => {
      if (cancelled) return;
      setFuse(
        new Fuse(posts, {
          keys: ["title", "description", "tags", "category"],
          threshold: 0.4,
        }),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [posts]);

  const results = useMemo(() => {
    if (!fuse || query.trim().length < 2) return [];
    return fuse.search(query.trim()).slice(0, 6);
  }, [fuse, query]);

  const showResults = focused && results.length > 0;

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <MagnifyingGlass
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-clad-ink-muted"
          weight="duotone"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search articles..."
          aria-label="Search blog articles"
          className="w-full rounded-clad-lg border border-clad-border bg-clad-surface py-3 pl-11 pr-4 text-sm text-clad-ink placeholder:text-clad-ink-muted focus:border-clad-accent focus:outline-none focus:ring-2 focus:ring-clad-accent/20"
        />
      </div>

      {showResults && (
        <ul
          role="listbox"
          className="absolute z-20 mt-2 w-full overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface shadow-[0_8px_24px_var(--clad-shadow-layer)]"
        >
          {results.map(({ item }) => (
            <li key={item.slug} role="option">
              <Link
                href={`/blog/${item.slug}`}
                className="block px-4 py-3 transition-colors hover:bg-clad-surface-2"
              >
                <p className="text-sm font-medium text-clad-ink">{item.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-clad-ink-muted">
                  {item.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
