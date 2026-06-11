import { CaretDown } from "@phosphor-icons/react/dist/ssr";

import type {
  BannerBlockConfig,
  DividerBlockConfig,
  FaqBlockConfig,
  GalleryBlockConfig,
  ImageBlockConfig,
  QuoteBlockConfig,
  StatsBlockConfig,
  TextBlockConfig,
} from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/* ── Text ── */

const TEXT_ALIGN = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export function TextBlock({ config }: { config: TextBlockConfig }) {
  const align = TEXT_ALIGN[config.align];

  if (config.style === "paragraph") {
    return (
      <p className={cn("text-sm leading-relaxed text-clad-ink-muted", align)}>
        {config.content}
      </p>
    );
  }

  if (config.style === "subheading") {
    return (
      <h3 className={cn("text-sm font-semibold uppercase tracking-[0.14em] text-clad-ink-muted", align)}>
        {config.content}
      </h3>
    );
  }

  return (
    <h2 className={cn("font-display text-lg font-bold tracking-tight text-clad-ink", align)}>
      {config.content}
    </h2>
  );
}

/* ── Divider ── */

const DIVIDER_SPACING = { sm: "py-1", md: "py-3", lg: "py-6" } as const;

export function DividerBlock({ config }: { config: DividerBlockConfig }) {
  return (
    <div className={cn("flex items-center justify-center", DIVIDER_SPACING[config.spacing])} aria-hidden>
      {config.style === "line" ? (
        <span className="h-px w-full bg-clad-border-strong" />
      ) : config.style === "dots" ? (
        <span className="flex items-center gap-2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="h-1.5 w-1.5 rounded-full bg-clad-ink-muted/40" />
          ))}
        </span>
      ) : null}
    </div>
  );
}

/* ── Image ── */

const IMAGE_RADIUS = {
  none: "rounded-none",
  md: "rounded-clad-md",
  xl: "rounded-clad-lg",
} as const;

export function ImageBlock({ config }: { config: ImageBlockConfig }) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs
    <img
      src={config.url}
      alt={config.alt}
      loading="lazy"
      className={cn(
        "w-full object-cover shadow-[0_2px_12px_var(--clad-shadow-layer)]",
        IMAGE_RADIUS[config.radius],
      )}
    />
  );

  return (
    <figure>
      {config.linkUrl ? (
        <a
          href={config.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-transform duration-200 hover:-translate-y-0.5"
        >
          {image}
        </a>
      ) : (
        image
      )}
      {config.caption ? (
        <figcaption className="mt-2 text-center text-xs text-clad-ink-muted">
          {config.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ── Gallery / portfolio ── */

export function GalleryBlock({ config }: { config: GalleryBlockConfig }) {
  return (
    <div>
      {config.title ? (
        <h2 className="mb-3 text-center font-display text-lg font-bold tracking-tight text-clad-ink">
          {config.title}
        </h2>
      ) : null}
      <div className={cn("grid gap-2.5", config.columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {config.items.map((item, index) => {
          const tile = (
            <div className="group relative overflow-hidden rounded-clad-md border border-clad-border bg-clad-surface shadow-[0_1px_3px_var(--clad-shadow-layer)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs */}
              <img
                src={item.imageUrl}
                alt={item.title ?? ""}
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
              {item.title ? (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-2.5 pb-2 pt-6 text-xs font-semibold text-white">
                  {item.title}
                </span>
              ) : null}
            </div>
          );

          return item.linkUrl ? (
            <a
              key={index}
              href={item.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              {tile}
            </a>
          ) : (
            <div key={index}>{tile}</div>
          );
        })}
      </div>
    </div>
  );
}

/* ── FAQ (native disclosure — no client JS) ── */

export function FaqBlock({ config }: { config: FaqBlockConfig }) {
  return (
    <div>
      {config.title ? (
        <h2 className="mb-3 text-center font-display text-lg font-bold tracking-tight text-clad-ink">
          {config.title}
        </h2>
      ) : null}
      <div className="flex flex-col gap-2">
        {config.items.map((item, index) => (
          <details
            key={index}
            className="group rounded-clad-md border border-clad-border-strong bg-clad-surface shadow-[0_1px_3px_var(--clad-shadow-layer)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-clad-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <CaretDown
                className="h-4 w-4 shrink-0 text-clad-ink-muted transition-transform duration-200 group-open:rotate-180"
                weight="bold"
              />
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-clad-ink-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

/* ── Banner / announcement ── */

const BANNER_STYLES = {
  accent:
    "border-clad-accent/30 bg-gradient-to-br from-clad-accent/15 to-clad-accent/5 text-clad-ink",
  neutral: "border-clad-border-strong bg-clad-surface-2 text-clad-ink",
  dark: "border-clad-ink/20 bg-clad-ink text-clad-surface",
} as const;

export function BannerBlock({ config }: { config: BannerBlockConfig }) {
  const inner = (
    <>
      <p className="font-display text-base font-bold tracking-tight">{config.title}</p>
      {config.message ? (
        <p
          className={cn(
            "mt-1 text-sm leading-relaxed",
            config.style === "dark" ? "text-clad-surface/80" : "text-clad-ink-muted",
          )}
        >
          {config.message}
        </p>
      ) : null}
      {config.url && config.buttonLabel ? (
        <span
          className={cn(
            "mt-3 inline-flex items-center rounded-full px-4 py-2 text-xs font-bold",
            config.style === "dark"
              ? "bg-clad-surface text-clad-ink"
              : "bg-clad-accent text-white shadow-[0_2px_12px_var(--clad-accent-glow)]",
          )}
        >
          {config.buttonLabel}
        </span>
      ) : null}
    </>
  );

  const className = cn(
    "rounded-clad-lg border p-5 text-center shadow-[0_2px_0_var(--clad-shadow-layer)]",
    BANNER_STYLES[config.style],
  );

  if (config.url) {
    return (
      <a
        href={config.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(className, "block transition-all duration-200 hover:-translate-y-0.5")}
      >
        {inner}
      </a>
    );
  }

  return <div className={className}>{inner}</div>;
}

/* ── Quote / testimonial ── */

export function QuoteBlock({ config }: { config: QuoteBlockConfig }) {
  return (
    <blockquote
      className={cn(
        "rounded-clad-lg border border-clad-border-strong bg-clad-surface px-5 py-6 shadow-[0_2px_0_var(--clad-shadow-layer)]",
        config.align === "center" ? "text-center" : "text-left",
      )}
    >
      <p className="font-display text-base font-medium italic leading-relaxed text-clad-ink">
        &ldquo;{config.quote}&rdquo;
      </p>
      {config.author ? (
        <footer className="mt-3">
          <cite className="not-italic">
            <span className="text-sm font-semibold text-clad-ink">{config.author}</span>
            {config.role ? (
              <span className="mt-0.5 block text-xs text-clad-ink-muted">{config.role}</span>
            ) : null}
          </cite>
        </footer>
      ) : null}
    </blockquote>
  );
}

/* ── Stats row ── */

export function StatsBlock({ config }: { config: StatsBlockConfig }) {
  return (
    <div className="rounded-clad-lg border border-clad-border-strong bg-clad-surface p-5 shadow-[0_2px_0_var(--clad-shadow-layer)]">
      {config.title ? (
        <p className="mb-4 text-center font-display text-sm font-bold tracking-tight text-clad-ink">
          {config.title}
        </p>
      ) : null}
      <div
        className={cn(
          "grid gap-4",
          config.items.length === 2 && "grid-cols-2",
          config.items.length === 3 && "grid-cols-3",
          config.items.length >= 4 && "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {config.items.map((item, index) => (
          <div key={index} className="text-center">
            <p className="font-display text-2xl font-bold tabular-nums tracking-tight text-clad-accent">
              {item.value}
            </p>
            <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-clad-ink-muted">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
