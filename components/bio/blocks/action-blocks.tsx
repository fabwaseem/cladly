import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";

import { PlatformIcon } from "@/components/icons/platform-icon";
import type {
  ButtonBlockConfig,
  ButtonGroupBlockConfig,
  DownloadBlockConfig,
  LinkBlockConfig,
  LinkGroupBlockConfig,
  ProductBlockConfig,
  SocialBlockConfig,
} from "@/lib/blocks/types";
import { getPlatform } from "@/lib/links/platforms";
import { cn } from "@/lib/utils";

/* ── Link (classic standalone button) ── */

function LinkButton({ config }: { config: LinkBlockConfig }) {
  return (
    <a
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      <PlatformIcon platform={config.platform} className="h-4.5 w-4.5 opacity-80" />
      {config.title}
    </a>
  );
}

export function LinkBlock({ config }: { config: LinkBlockConfig }) {
  return <LinkButton config={config} />;
}

/* ── Links group (card + stacked rows) ── */

function LinkGroupRow({ config }: { config: LinkBlockConfig }) {
  return (
    <a
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-link-group-row group flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-clad-ink transition-colors hover:bg-clad-accent/6"
    >
      <span className="clad-link-group-row-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-clad-sm border border-clad-border bg-clad-surface text-clad-ink shadow-[0_1px_2px_var(--clad-shadow-layer)] transition-colors group-hover:border-clad-accent/35 group-hover:text-clad-accent">
        <PlatformIcon platform={config.platform} className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 truncate font-semibold">{config.title}</span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-clad-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-clad-accent group-hover:opacity-100"
        weight="bold"
      />
    </a>
  );
}

export function LinkGroupBlock({ config }: { config: LinkGroupBlockConfig }) {
  const hasHeader = Boolean(config.title || config.description);

  return (
    <div className="clad-link-group overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface-2 shadow-[0_2px_0_var(--clad-shadow-layer)]">
      {hasHeader ? (
        <div className="border-b border-clad-border bg-clad-surface px-4 py-3.5 text-center">
          {config.title ? (
            <p className="font-display text-sm font-bold tracking-tight text-clad-ink">
              {config.title}
            </p>
          ) : null}
          {config.description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-clad-ink-muted">
              {config.description}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="divide-y divide-clad-border">
        {config.items.map((item, index) => (
          <LinkGroupRow key={index} config={item} />
        ))}
      </div>
    </div>
  );
}

/* ── Button (standalone CTA) ── */

function ctaVariantClass(variant: ButtonBlockConfig["variant"]) {
  switch (variant) {
    case "fill":
      return "bg-gradient-to-br from-clad-accent to-clad-accent-mid text-white shadow-[0_4px_20px_var(--clad-accent-glow)] hover:shadow-[0_6px_28px_var(--clad-accent-glow)]";
    case "outline":
      return "border-2 border-clad-accent bg-transparent text-clad-accent hover:bg-clad-accent/5";
    case "soft":
      return "bg-clad-accent/10 text-clad-accent hover:bg-clad-accent/15";
  }
}

function CtaButton({
  label,
  url,
  variant,
  size,
  grouped = false,
}: {
  label: string;
  url: string;
  variant: ButtonBlockConfig["variant"];
  size: ButtonBlockConfig["size"];
  grouped?: boolean;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 active:scale-[0.99]",
        grouped
          ? cn(
              "clad-button-group-item w-full rounded-none bg-clad-surface px-4 py-3.5",
              variant === "fill" &&
                "text-clad-accent hover:bg-clad-accent/8",
              variant === "outline" &&
                "text-clad-accent hover:bg-clad-accent/6",
              variant === "soft" &&
                "bg-clad-accent/5 text-clad-accent hover:bg-clad-accent/12",
            )
          : cn(
              "rounded-full hover:-translate-y-0.5",
              size === "lg" ? "px-6 py-4.5 text-[15px]" : "px-5 py-3.5",
              ctaVariantClass(variant),
            ),
      )}
    >
      {label}
      <ArrowUpRight className="h-4 w-4" weight="bold" />
    </a>
  );
}

export function ButtonBlock({ config }: { config: ButtonBlockConfig }) {
  return (
    <CtaButton
      label={config.label}
      url={config.url}
      variant={config.variant}
      size={config.size}
    />
  );
}

/* ── Buttons group (card + segmented actions) ── */

export function ButtonGroupBlock({ config }: { config: ButtonGroupBlockConfig }) {
  const isGrid = config.layout === "grid";

  return (
    <div className="clad-button-group overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface-2 shadow-[0_2px_0_var(--clad-shadow-layer)]">
      {config.title ? (
        <div className="border-b border-clad-border bg-clad-surface px-4 py-3.5 text-center">
          <p className="font-display text-sm font-bold tracking-tight text-clad-ink">
            {config.title}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          isGrid
            ? "grid grid-cols-2 gap-px bg-clad-border p-px"
            : "divide-y divide-clad-border",
        )}
      >
        {config.items.map((item, index) => (
          <CtaButton
            key={index}
            label={item.label}
            url={item.url}
            variant={config.variant}
            size={config.size}
            grouped
          />
        ))}
      </div>
    </div>
  );
}

/* ── Social icon row ── */

export function SocialBlock({ config }: { config: SocialBlockConfig }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {config.items.map((item, index) => (
        <a
          key={index}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={getPlatform(item.platform).name}
          title={getPlatform(item.platform).name}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-clad-border-strong bg-clad-surface text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:text-clad-accent"
        >
          <PlatformIcon platform={item.platform} className="h-4.5 w-4.5" />
        </a>
      ))}
    </div>
  );
}

/* ── Product card ── */

export function ProductBlock({ config }: { config: ProductBlockConfig }) {
  return (
    <a
      href={config.buyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3.5 rounded-clad-lg border border-clad-border-strong bg-clad-surface p-3 shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      {config.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs
        <img
          src={config.imageUrl}
          alt={config.title}
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-clad-md border border-clad-border object-cover"
        />
      ) : null}

      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-semibold text-clad-ink">
          {config.title}
        </span>
        {config.description ? (
          <span className="mt-0.5 block truncate text-xs text-clad-ink-muted">
            {config.description}
          </span>
        ) : null}
      </span>

      <span className="shrink-0 rounded-clad-md bg-gradient-to-br from-clad-accent to-clad-accent-mid px-3 py-2 text-xs font-bold text-white shadow-[0_2px_12px_var(--clad-accent-glow)]">
        {config.buttonLabel ?? `${config.currency} ${config.price}`}
      </span>
    </a>
  );
}

/* ── Download card ── */

export function DownloadBlock({ config }: { config: DownloadBlockConfig }) {
  return (
    <a
      href={config.fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="flex items-center gap-3.5 rounded-clad-lg border border-clad-border-strong bg-clad-surface p-4 shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-clad-md bg-clad-accent/10 text-clad-accent">
        <DownloadSimple className="h-6 w-6" weight="duotone" />
      </span>

      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-semibold text-clad-ink">
          {config.title}
        </span>
        {config.description ? (
          <span className="mt-0.5 block truncate text-xs text-clad-ink-muted">
            {config.description}
          </span>
        ) : null}
      </span>

      <span className="shrink-0 rounded-clad-md border border-clad-accent/30 bg-clad-accent/5 px-3 py-2 text-xs font-bold text-clad-accent">
        {config.buttonLabel}
      </span>
    </a>
  );
}
