import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";

import { PlatformIcon } from "@/components/icons/platform-icon";
import { PreviewSafeLink } from "@/components/bio/blocks/preview-safe-link";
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
import { deliverImageUrl, IMAGE_DELIVERY } from "@/lib/images/optimize-remote-image";
import type { BlockVariant } from "@/lib/skins/block-variants";
import { cn } from "@/lib/utils";

/* ── Link (classic standalone button) ── */

function MenuLineLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-baseline gap-2.5 py-2.5 font-serif text-[1.05rem] font-semibold text-clad-ink transition-colors hover:text-clad-accent"
    >
      <PlatformIcon
        platform={config.platform}
        className="h-4 w-4 shrink-0 self-center opacity-70"
      />
      <span className="min-w-0 truncate">{config.title}</span>
      <span
        className="clad-link-row-leader mx-0.5 min-w-[1.5rem] flex-1 self-center border-b border-dotted border-clad-border-strong"
        aria-hidden
      />
      <span className="clad-link-row-action shrink-0 self-center font-serif text-sm italic text-clad-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-clad-accent">
        servir →
      </span>
    </PreviewSafeLink>
  );
}

function TerminalRowLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-center gap-2 py-1 font-mono text-sm text-clad-ink transition-colors hover:text-clad-accent"
    >
      <span className="clad-link-row-prefix text-clad-accent" aria-hidden>
        &gt;
      </span>
      <PlatformIcon
        platform={config.platform}
        className="h-3.5 w-3.5 opacity-70"
      />
      <span className="truncate">{config.title}</span>
    </PreviewSafeLink>
  );
}

function ExhibitLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-center gap-3 border-b border-clad-border py-3 transition-colors hover:bg-clad-surface-2/80"
    >
      <PlatformIcon
        platform={config.platform}
        className="h-4 w-4 text-clad-ink-muted"
      />
      <span className="min-w-0 flex-1 truncate font-serif font-semibold text-clad-ink group-hover:text-clad-accent">
        {config.title}
      </span>
      <span className="clad-link-row-action font-serif text-sm italic text-clad-ink-muted group-hover:text-clad-accent">
        ⤷
      </span>
    </PreviewSafeLink>
  );
}

function LedgerLineLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm px-1 py-2.5 font-mono text-sm transition-colors hover:text-clad-accent"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <PlatformIcon
          platform={config.platform}
          className="h-4 w-4 shrink-0 opacity-70"
        />
        <span className="truncate font-semibold">{config.title}</span>
      </span>
      <span className="clad-link-row-action shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-clad-ink-muted group-hover:text-clad-accent">
        ref ↗
      </span>
    </PreviewSafeLink>
  );
}

function SetRowLink({
  config,
  setNumber,
}: {
  config: LinkBlockConfig;
  setNumber: number;
}) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link skin-form-set-row group relative flex items-center gap-3 overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3 font-mono text-sm text-clad-ink transition-colors hover:border-clad-accent/50"
    >
      <span
        className="clad-link-row-prefix shrink-0 text-[10px] font-bold uppercase tracking-wider text-clad-accent"
        aria-hidden
      >
        Set {String(setNumber).padStart(2, "0")}
      </span>
      <PlatformIcon
        platform={config.platform}
        className="h-4 w-4 shrink-0 opacity-80"
      />
      <span className="min-w-0 flex-1 truncate font-extrabold uppercase italic tracking-tight">
        {config.title}
      </span>
      <span className="clad-link-row-action shrink-0 text-xs font-bold text-clad-accent opacity-0 transition-opacity group-hover:opacity-100">
        GO →
      </span>
    </PreviewSafeLink>
  );
}

function LessonLineLink({
  config,
  lessonNumber,
}: {
  config: LinkBlockConfig;
  lessonNumber: number;
}) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-center gap-3 py-2 text-sm text-clad-ink transition-colors hover:text-clad-accent"
    >
      <span
        className="clad-link-row-prefix flex h-5 w-5 shrink-0 items-center justify-center rounded border border-dashed border-current/40 text-[10px] text-clad-ink-muted group-hover:border-clad-accent group-hover:text-clad-accent"
        aria-hidden
      >
        ☐
      </span>
      <span className="clad-link-row-prefix shrink-0 font-mono text-xs tabular-nums text-clad-ink-muted">
        {lessonNumber}.
      </span>
      <PlatformIcon
        platform={config.platform}
        className="h-4 w-4 shrink-0 opacity-70"
      />
      <span className="min-w-0 flex-1 truncate font-semibold">
        {config.title}
      </span>
    </PreviewSafeLink>
  );
}

function SpecLineLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-center gap-2 py-1.5 font-mono text-sm uppercase tracking-wide text-clad-ink transition-colors hover:text-clad-accent"
    >
      <span className="clad-link-row-prefix shrink-0 text-clad-ink-muted" aria-hidden>
        ├──
      </span>
      <PlatformIcon
        platform={config.platform}
        className="h-3.5 w-3.5 shrink-0 opacity-70"
      />
      <span className="min-w-0 flex-1 truncate">{config.title}</span>
      <span className="clad-link-row-action shrink-0 text-[10px] text-clad-ink-muted group-hover:text-clad-accent">
        REF↗
      </span>
    </PreviewSafeLink>
  );
}

function FolioLineLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link group flex items-baseline gap-2 py-2 font-serif text-[1.02rem] text-clad-ink transition-colors hover:text-clad-accent"
    >
      <PlatformIcon
        platform={config.platform}
        className="h-4 w-4 shrink-0 self-center opacity-70"
      />
      <span className="min-w-0 truncate font-semibold">{config.title}</span>
      <span
        className="clad-link-row-leader mx-0.5 min-w-[1rem] flex-1 self-center border-b border-dotted border-clad-border-strong"
        aria-hidden
      />
      <span className="clad-link-row-action shrink-0 font-serif text-sm italic text-clad-ink-muted group-hover:text-clad-accent">
        p. →
      </span>
    </PreviewSafeLink>
  );
}

function PortfolioIndexLink({ config }: { config: LinkBlockConfig }) {
  const platform = getPlatform(config.platform);

  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-structural-link skin-atelier-index-link group flex items-center gap-4 py-4 transition-colors"
    >
      <span className="clad-link-row-thumb flex h-16 w-16 shrink-0 items-center justify-center rounded-sm border border-clad-border bg-clad-surface-2 text-clad-ink shadow-[0_1px_2px_var(--clad-shadow-layer)] transition-all duration-300 group-hover:border-clad-accent/40 group-hover:text-clad-accent">
        <PlatformIcon
          platform={config.platform}
          className="h-6 w-6 opacity-85"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-[family-name:var(--font-playfair)] text-lg font-semibold tracking-[-0.02em] text-clad-ink transition-colors group-hover:text-clad-accent sm:text-xl">
          {config.title}
        </span>
        <span className="mt-0.5 block truncate font-[family-name:var(--font-inter)] text-[11px] font-medium uppercase tracking-[0.18em] text-clad-ink-muted">
          {platform.name}
        </span>
      </span>
      <ArrowUpRight
        className="clad-link-row-arrow h-5 w-5 shrink-0 text-clad-ink-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-clad-accent group-hover:opacity-100"
        weight="bold"
      />
    </PreviewSafeLink>
  );
}

function PillCtaLink({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-clad-accent to-clad-accent-mid px-6 py-4 text-sm font-semibold text-white shadow-[0_8px_24px_color-mix(in_srgb,var(--clad-accent)_28%,transparent)] transition-[filter,box-shadow] duration-200 hover:brightness-[1.04] hover:shadow-[0_10px_28px_color-mix(in_srgb,var(--clad-accent)_34%,transparent)]"
    >
      <PlatformIcon platform={config.platform} className="h-4 w-4 opacity-90" />
      {config.title}
    </PreviewSafeLink>
  );
}

const STRUCTURAL_LINK_VARIANTS: BlockVariant[] = [
  "menu-line",
  "terminal-row",
  "exhibit",
  "ledger-line",
  "set-row",
  "lesson-line",
  "spec-line",
  "folio-line",
  "portfolio-index",
];

function StructuralLinkRow({
  config,
  variant,
  index,
}: {
  config: LinkBlockConfig;
  variant: BlockVariant;
  index: number;
}) {
  switch (variant) {
    case "menu-line":
      return <MenuLineLink config={config} />;
    case "terminal-row":
      return <TerminalRowLink config={config} />;
    case "exhibit":
      return <ExhibitLink config={config} />;
    case "ledger-line":
      return <LedgerLineLink config={config} />;
    case "set-row":
      return <SetRowLink config={config} setNumber={index + 1} />;
    case "lesson-line":
      return <LessonLineLink config={config} lessonNumber={index + 1} />;
    case "spec-line":
      return <SpecLineLink config={config} />;
    case "folio-line":
      return <FolioLineLink config={config} />;
    case "portfolio-index":
      return <PortfolioIndexLink config={config} />;
    default:
      return <LinkButton config={config} />;
  }
}

function LinkButton({ config }: { config: LinkBlockConfig }) {
  return (
    <PreviewSafeLink
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      <PlatformIcon
        platform={config.platform}
        className="h-4.5 w-4.5 opacity-80"
      />
      {config.title}
    </PreviewSafeLink>
  );
}

export function LinkBlock({
  config,
  variant = "default",
  blockIndex = 0,
}: {
  config: LinkBlockConfig;
  variant?: BlockVariant;
  blockIndex?: number;
}) {
  const usePillCta =
    variant === "pill-cta" &&
    (!config.appearance || config.appearance === "default");

  if (usePillCta) {
    return <PillCtaLink config={config} />;
  }

  if (STRUCTURAL_LINK_VARIANTS.includes(variant)) {
    return (
      <StructuralLinkRow config={config} variant={variant} index={blockIndex} />
    );
  }

  return <LinkButton config={config} />;
}

/* ── Links group (card + stacked rows) ── */

function LinkGroupRow({
  config,
  preview = false,
}: {
  config: LinkBlockConfig;
  preview?: boolean;
}) {
  return (
    <PreviewSafeLink
      preview={preview}
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="clad-link-group-row group flex items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-clad-ink transition-colors hover:bg-clad-accent/6"
    >
      <span className="clad-link-group-row-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-clad-sm border border-clad-border bg-clad-surface text-clad-ink shadow-[0_1px_2px_var(--clad-shadow-layer)] transition-colors group-hover:border-clad-accent/35 group-hover:text-clad-accent">
        <PlatformIcon platform={config.platform} className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-left font-semibold">
        {config.title}
      </span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-clad-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-clad-accent group-hover:opacity-100"
        weight="bold"
      />
    </PreviewSafeLink>
  );
}

export function LinkGroupBlock({
  config,
  variant = "default",
  preview = false,
}: {
  config: LinkGroupBlockConfig;
  variant?: BlockVariant;
  preview?: boolean;
}) {
  if (variant === "terminal-row") {
    return (
      <div className="overflow-hidden rounded-md border border-clad-border bg-black/25 font-mono text-sm">
        {config.title ? (
          <p className="border-b border-clad-border px-3 py-2 text-xs text-clad-ink-muted">
            drwxr-xr-x {config.title}
          </p>
        ) : null}
        <div className="divide-y divide-clad-border/60">
          {config.items.map((item, index) => (
            <TerminalRowLink key={index} config={item} />
          ))}
        </div>
      </div>
    );
  }

  if (STRUCTURAL_LINK_VARIANTS.includes(variant)) {
    const headerClass =
      variant === "menu-line" ||
      variant === "folio-line" ||
      variant === "exhibit"
        ? "text-center font-mono text-[10px] uppercase tracking-[0.35em] text-clad-ink-muted"
        : variant === "spec-line"
          ? "font-mono text-[10px] uppercase tracking-[0.25em] text-clad-ink-muted"
          : variant === "set-row"
            ? "font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-clad-accent"
            : variant === "portfolio-index"
              ? "font-[family-name:var(--font-inter)] text-[11px] font-medium uppercase tracking-[0.22em] text-clad-ink-muted"
              : "font-mono text-[10px] uppercase tracking-[0.3em] text-clad-ink-muted";

    return (
      <div
        className={cn(
          variant === "menu-line" && "skin-link-group-menu",
          variant === "spec-line" && "skin-link-group-spec",
          variant === "set-row" && "skin-link-group-sets",
        )}
      >
        {config.title ? (
          <p className={cn("mb-2 font-semibold text-clad-ink", headerClass)}>
            {config.title}
          </p>
        ) : null}
        {config.description ? (
          <p className="mb-3 text-xs leading-relaxed text-clad-ink-muted">
            {config.description}
          </p>
        ) : null}
        <div
          className={cn(
            variant === "exhibit" && "divide-y divide-clad-border",
            variant === "set-row" && "space-y-2",
            variant === "lesson-line" && "space-y-0.5",
            variant === "portfolio-index" && "divide-y divide-clad-border",
          )}
        >
          {config.items.map((item, index) => (
            <StructuralLinkRow
              key={index}
              config={item}
              variant={variant}
              index={index}
            />
          ))}
        </div>
      </div>
    );
  }

  const hasHeader = Boolean(config.title || config.description);

  return (
    <div className="clad-link-group overflow-hidden rounded-clad-lg border border-clad-border-strong bg-clad-surface-2 text-left shadow-[0_2px_0_var(--clad-shadow-layer)]">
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
          <LinkGroupRow key={index} config={item} preview={preview} />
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
    <PreviewSafeLink
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 active:scale-[0.99]",
        grouped
          ? cn(
              "clad-button-group-item w-full rounded-none px-4 py-3.5 text-sm font-semibold",
              variant === "fill" &&
                "bg-gradient-to-br from-clad-accent to-clad-accent-mid text-white shadow-[0_2px_12px_var(--clad-accent-glow)]",
              variant === "outline" &&
                "border-2 border-clad-accent bg-transparent text-clad-accent hover:bg-clad-accent/5",
              variant === "soft" &&
                "bg-clad-accent/10 text-clad-accent hover:bg-clad-accent/15",
            )
          : cn(
              "rounded-full transition-[filter,box-shadow] duration-200 hover:brightness-[1.03]",
              size === "lg" ? "px-6 py-4.5 text-[15px]" : "px-5 py-3.5",
              ctaVariantClass(variant),
            ),
      )}
    >
      {label}
      <ArrowUpRight className="h-4 w-4" weight="bold" />
    </PreviewSafeLink>
  );
}

export function ButtonBlock({
  config,
  variant: skinVariant = "default",
}: {
  config: ButtonBlockConfig;
  variant?: BlockVariant;
}) {
  const forcePill = skinVariant === "pill-cta";
  return (
    <CtaButton
      label={config.label}
      url={config.url}
      variant={forcePill ? "fill" : config.variant}
      size={config.size}
      grouped={skinVariant === "terminal-row"}
    />
  );
}

/* ── Buttons group (card + segmented actions) ── */

export function ButtonGroupBlock({
  config,
  variant = "default",
}: {
  config: ButtonGroupBlockConfig;
  variant?: BlockVariant;
}) {
  const isGrid = config.layout === "grid";
  const forcePill = variant === "pill-cta";

  return (
    <div
      className={cn(
        "clad-button-group overflow-hidden",
        !forcePill &&
          "rounded-clad-lg border border-clad-border-strong bg-clad-surface-2 shadow-[0_2px_0_var(--clad-shadow-layer)]",
      )}
    >
      {config.title ? (
        <div
          className={cn(
            "px-4 py-3.5 text-center",
            !forcePill && "border-b border-clad-border bg-clad-surface",
          )}
        >
          <p className="font-display text-sm font-bold tracking-tight text-clad-ink">
            {config.title}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          "clad-button-group-items",
          forcePill && "flex flex-col gap-2",
          !forcePill &&
            (isGrid
              ? "grid grid-cols-2 gap-px bg-clad-border"
              : "divide-y divide-clad-border"),
        )}
      >
        {config.items.map((item, index) => (
          <CtaButton
            key={index}
            label={item.label}
            url={item.url}
            variant={forcePill ? "fill" : config.variant}
            size={config.size}
            grouped={!forcePill}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Social icon row ── */

export function SocialBlock({
  config,
  variant = "default",
  preview = false,
}: {
  config: SocialBlockConfig;
  variant?: BlockVariant;
  preview?: boolean;
}) {
  if (variant === "terminal-row") {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm">
        {config.items.map((item, index) => (
          <PreviewSafeLink
            key={index}
            preview={preview}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-clad-ink transition-colors hover:text-clad-accent"
          >
            <span className="text-clad-accent" aria-hidden>
              [
            </span>
            <PlatformIcon platform={item.platform} className="h-3.5 w-3.5" />
            <span>{getPlatform(item.platform).name}</span>
            <span className="text-clad-accent" aria-hidden>
              ]
            </span>
          </PreviewSafeLink>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5",
        variant === "glass-inset" ? "justify-center" : "justify-center",
      )}
    >
      {config.items.map((item, index) => (
        <PreviewSafeLink
          key={index}
          preview={preview}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={getPlatform(item.platform).name}
          title={getPlatform(item.platform).name}
          className={cn(
            "flex items-center justify-center text-clad-ink transition-all duration-200 hover:text-clad-accent",
            variant === "glass-inset"
              ? "h-10 w-10 rounded-full border border-white/14 bg-white/6 backdrop-blur-sm hover:-translate-y-0.5"
              : "h-11 w-11 rounded-full border border-clad-border-strong bg-clad-surface shadow-[0_2px_0_var(--clad-shadow-layer)] hover:-translate-y-0.5 hover:border-clad-accent/40",
          )}
        >
          <PlatformIcon platform={item.platform} className="h-4.5 w-4.5" />
        </PreviewSafeLink>
      ))}
    </div>
  );
}

/* ── Product card ── */

export function ProductBlock({
  config,
  variant = "default",
}: {
  config: ProductBlockConfig;
  variant?: BlockVariant;
}) {
  if (variant === "ledger-line") {
    return (
      <PreviewSafeLink
        href={config.buyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex w-full items-center gap-3 py-1 font-mono text-sm transition-colors hover:text-clad-accent"
      >
        <span className="min-w-0 flex-1 truncate font-semibold">
          {config.title}
        </span>
        <span className="shrink-0 tabular-nums text-clad-ink-muted group-hover:text-clad-accent">
          {config.currency} {config.price}
        </span>
        <span className="shrink-0 text-clad-ink-muted group-hover:text-clad-accent">
          ↗
        </span>
      </PreviewSafeLink>
    );
  }

  return (
    <PreviewSafeLink
      href={config.buyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3.5 rounded-clad-lg border border-clad-border-strong bg-clad-surface p-3 shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      {config.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URLs
        <img
          src={deliverImageUrl(config.imageUrl, IMAGE_DELIVERY.product)}
          alt={config.title}
          width={112}
          height={112}
          loading="lazy"
          decoding="async"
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
    </PreviewSafeLink>
  );
}

/* ── Download card ── */

export function DownloadBlock({
  config,
  variant = "default",
}: {
  config: DownloadBlockConfig;
  variant?: BlockVariant;
}) {
  if (variant === "ledger-line") {
    return (
      <PreviewSafeLink
        href={config.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        download
        className="group flex w-full items-center gap-3 py-1 font-mono text-sm transition-colors hover:text-clad-accent"
      >
        <DownloadSimple
          className="h-4 w-4 shrink-0 opacity-70"
          weight="duotone"
        />
        <span className="min-w-0 flex-1 truncate font-semibold">
          {config.title}
        </span>
        <span className="shrink-0 text-clad-ink-muted group-hover:text-clad-accent">
          DL↗
        </span>
      </PreviewSafeLink>
    );
  }

  return (
    <PreviewSafeLink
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
    </PreviewSafeLink>
  );
}
