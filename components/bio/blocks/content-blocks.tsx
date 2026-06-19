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
import {
  deliverImageSrcSet,
  deliverImageSizes,
  deliverImageUrl,
  IMAGE_DELIVERY,
} from "@/lib/images/optimize-remote-image";
import type { BlockVariant } from "@/lib/skins/block-variants";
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
      <h3
        className={cn(
          "text-sm font-semibold uppercase tracking-[0.14em] text-clad-ink-muted",
          align,
        )}
      >
        {config.content}
      </h3>
    );
  }

  return (
    <h2
      className={cn(
        "font-display text-lg font-bold tracking-tight text-clad-ink",
        align,
      )}
    >
      {config.content}
    </h2>
  );
}

/* ── Divider ── */

const DIVIDER_SPACING = { sm: "py-1", md: "py-3", lg: "py-6" } as const;

export function DividerBlock({ config }: { config: DividerBlockConfig }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        DIVIDER_SPACING[config.spacing],
      )}
      aria-hidden
    >
      {config.style === "line" ? (
        <span className="h-px w-full bg-clad-border-strong" />
      ) : config.style === "dots" ? (
        <span className="flex items-center gap-2">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-clad-ink-muted/40"
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}

/* ── Image ── */

export function ImageBlock({
  config,
  variant = "default",
  priority = false,
}: {
  config: ImageBlockConfig;
  variant?: BlockVariant;
  priority?: boolean;
}) {
  const edgeBleed = variant === "edge-bleed";
  const thumbnailInline = variant === "thumbnail-inline";

  if (thumbnailInline) {
    const thumbSrc = deliverImageUrl(config.url, IMAGE_DELIVERY.thumbInline);
    const thumb = (
      // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs
      <img
        src={thumbSrc}
        alt={config.alt}
        width={48}
        height={48}
        loading="lazy"
        decoding="async"
        className="h-12 w-12 shrink-0 rounded border border-clad-border object-cover"
      />
    );

    const body = (
      <>
        {thumb}
        <span className="min-w-0 truncate font-mono text-sm text-clad-ink">
          {config.alt || config.caption || "image"}
        </span>
      </>
    );

    if (config.linkUrl) {
      return (
        <a
          href={config.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 py-1 font-mono text-sm transition-colors hover:text-clad-accent"
        >
          {body}
        </a>
      );
    }

    return (
      <div className="flex items-center gap-3 py-1 font-mono text-sm">
        {body}
      </div>
    );
  }

  const radiusClass = edgeBleed ? "rounded-sm" : undefined;

  const delivery = priority ? IMAGE_DELIVERY.hero : IMAGE_DELIVERY.content;
  const srcSet = priority ? deliverImageSrcSet(config.url) : undefined;
  const src = deliverImageUrl(config.url, delivery);

  const imageEl = (
    // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? deliverImageSizes() : undefined}
      alt={config.alt}
      width={1200}
      height={900}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      className={cn(
        "block aspect-[4/3] w-full object-cover",
        edgeBleed && "max-h-72 sm:max-h-96",
      )}
    />
  );

  const frameClass = cn(
    "clad-image-frame relative m-0 overflow-hidden",
    radiusClass,
    edgeBleed ? "shadow-none" : "shadow-[0_2px_12px_var(--clad-shadow-layer)]",
  );

  return (
    <figure className={frameClass}>
      {config.linkUrl ? (
        <a
          href={config.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-transform duration-200 hover:-translate-y-0.5"
        >
          {imageEl}
        </a>
      ) : (
        imageEl
      )}
      {config.caption ? (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pb-3 pt-10 text-left text-xs font-medium leading-snug text-white">
          {config.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ── Gallery / portfolio ── */

export function GalleryBlock({
  config,
  variant = "default",
}: {
  config: GalleryBlockConfig;
  variant?: BlockVariant;
}) {
  const edgeBleed = variant === "edge-bleed";
  const thumbnailInline = variant === "thumbnail-inline";

  if (thumbnailInline) {
    return (
      <div className="space-y-1 font-mono text-sm">
        {config.title ? (
          <p className="mb-2 text-xs text-clad-ink-muted">./{config.title}</p>
        ) : null}
        {config.items.map((item, index) => {
          const thumbSrc = deliverImageUrl(item.imageUrl, IMAGE_DELIVERY.thumbInline);
          const row = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs */}
              <img
                src={thumbSrc}
                alt={item.title ?? ""}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                className="h-10 w-10 shrink-0 rounded object-cover"
              />
              <span className="truncate text-clad-ink">
                {item.title ?? `frame-${index + 1}`}
              </span>
            </>
          );

          return item.linkUrl ? (
            <a
              key={index}
              href={item.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 py-0.5 transition-colors hover:text-clad-accent"
            >
              <span className="text-clad-accent" aria-hidden>
                &gt;
              </span>
              {row}
            </a>
          ) : (
            <div key={index} className="flex items-center gap-2 py-0.5">
              <span className="text-clad-accent" aria-hidden>
                &gt;
              </span>
              {row}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      {config.title ? (
        <h2 className="mb-3 text-center font-display text-lg font-bold tracking-tight text-clad-ink">
          {config.title}
        </h2>
      ) : null}
      <div
        className={cn(
          "grid gap-2.5",
          edgeBleed
            ? "grid-cols-2 gap-1 sm:grid-cols-3"
            : config.columns === 3
              ? "grid-cols-3"
              : "grid-cols-2",
        )}
        data-gallery-columns={config.columns}
      >
        {config.items.map((item, index) => {
          const tileSrc = deliverImageUrl(item.imageUrl, IMAGE_DELIVERY.gallery);
          const tile = (
            <div
              className={cn(
                "group relative overflow-hidden",
                edgeBleed
                  ? "rounded-sm"
                  : "rounded-clad-md border border-clad-border bg-clad-surface shadow-[0_1px_3px_var(--clad-shadow-layer)]",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs */}
              <img
                src={tileSrc}
                alt={item.title ?? ""}
                width={400}
                height={400}
                loading="lazy"
                decoding="async"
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
      <div className="flex flex-col gap-2 text-left">
        {config.items.map((item, index) => (
          <details
            key={index}
            className="group rounded-clad-md border border-clad-border-strong bg-clad-surface text-left shadow-[0_1px_3px_var(--clad-shadow-layer)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-clad-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <CaretDown
                className="h-4 w-4 shrink-0 text-clad-ink-muted transition-transform duration-200 group-open:rotate-180"
                weight="bold"
              />
            </summary>
            <p className="px-4 pb-4 text-left text-sm leading-relaxed text-clad-ink-muted">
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
      <p className="font-display text-base font-bold tracking-tight">
        {config.title}
      </p>
      {config.message ? (
        <p
          className={cn(
            "mt-1 text-sm leading-relaxed",
            config.style === "dark"
              ? "text-clad-surface/80"
              : "text-clad-ink-muted",
          )}
        >
          {config.message}
        </p>
      ) : null}
      {config.url && config.buttonLabel ? (
        <span
          className={cn(
            "clad-banner-cta mt-3 inline-flex items-center rounded-full px-4 py-2 text-xs font-bold",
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
        className={cn(
          className,
          "block transition-all duration-200 hover:-translate-y-0.5",
        )}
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
            <span className="text-sm font-semibold text-clad-ink">
              {config.author}
            </span>
            {config.role ? (
              <span className="mt-0.5 block text-xs text-clad-ink-muted">
                {config.role}
              </span>
            ) : null}
          </cite>
        </footer>
      ) : null}
    </blockquote>
  );
}

/* ── Stats row ── */

export function StatsBlock({
  config,
  variant = "default",
}: {
  config: StatsBlockConfig;
  variant?: BlockVariant;
}) {
  if (variant === "printf") {
    return (
      <div className="overflow-hidden font-mono text-sm">
        {config.title ? (
          <p className="mb-2 border-b border-clad-border pb-2 text-xs uppercase tracking-wider text-clad-ink-muted">
            {config.title}
          </p>
        ) : null}
        <table className="w-full border-collapse">
          <tbody>
            {config.items.map((item, index) => (
              <tr key={index} className="border-b border-clad-border/60">
                <td className="py-1.5 pr-4 text-clad-ink-muted">
                  {item.label}
                </td>
                <td className="py-1.5 text-right font-semibold tabular-nums text-clad-accent">
                  {item.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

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
