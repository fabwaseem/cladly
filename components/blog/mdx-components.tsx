import type { MDXComponents } from "mdx/types";

import { BlogProse } from "@/components/blog/prose";
import { cn } from "@/lib/utils";

export function getMdxComponents(): MDXComponents {
  return {
    wrapper: ({ children }) => <BlogProse>{children}</BlogProse>,
    table: ({ className, ...props }) => (
      <div className="my-6 overflow-x-auto rounded-clad-md border border-clad-border">
        <table
          className={cn("w-full min-w-[480px] text-left text-sm", className)}
          {...props}
        />
      </div>
    ),
    th: ({ className, ...props }) => (
      <th
        className={cn(
          "border-b border-clad-border bg-clad-surface-2 px-4 py-3 font-semibold text-clad-ink",
          className,
        )}
        {...props}
      />
    ),
    td: ({ className, ...props }) => (
      <td
        className={cn(
          "border-b border-clad-border px-4 py-3 text-clad-ink-muted",
          className,
        )}
        {...props}
      />
    ),
    a: ({ className, href, ...props }) => (
      <a
        href={href}
        className={cn(
          "font-medium text-clad-accent underline decoration-clad-accent/30 underline-offset-2 transition-colors hover:decoration-clad-accent",
          className,
        )}
        {...props}
      />
    ),
    img: ({ className, src, alt, ...props }) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        className={cn(
          "my-6 w-full rounded-clad-md border border-clad-border",
          className,
        )}
        {...props}
      />
    ),
  };
}
