import { CalendarBlank, MapPin } from "@phosphor-icons/react/dist/ssr";

import { mapEmbedUrl, musicEmbedUrl, videoEmbedUrl } from "@/lib/blocks/embeds";
import type {
  CalendarBlockConfig,
  MapBlockConfig,
  MusicBlockConfig,
  VideoBlockConfig,
} from "@/lib/blocks/types";
import type { BlockVariant } from "@/lib/skins/block-variants";
import { cn } from "@/lib/utils";

/* ── Video (YouTube / Vimeo) ── */

export function VideoBlock({
  config,
  variant = "default",
}: {
  config: VideoBlockConfig;
  variant?: BlockVariant;
}) {
  const src = videoEmbedUrl(config.url);
  const edgeBleed = variant === "edge-bleed";

  if (!src) {
    return (
      <a
        href={config.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40"
      >
        {config.title ?? "Watch video"}
      </a>
    );
  }

  return (
    <div>
      {config.title ? (
        <h2 className="mb-2.5 text-center font-display text-lg font-bold tracking-tight text-clad-ink">
          {config.title}
        </h2>
      ) : null}
      <div
        className={cn(
          "overflow-hidden bg-black",
          edgeBleed
            ? "rounded-sm"
            : "rounded-clad-lg border border-clad-border shadow-[0_2px_12px_var(--clad-shadow-layer)]",
        )}
      >
        <iframe
          src={src}
          title={config.title ?? "Video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="aspect-video w-full"
        />
      </div>
    </div>
  );
}

/* ── Music (Spotify / SoundCloud / Apple Music) ── */

export function MusicBlock({ config }: { config: MusicBlockConfig }) {
  const embed = musicEmbedUrl(config.url);

  if (!embed) {
    return (
      <a
        href={config.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40"
      >
        Listen
      </a>
    );
  }

  return (
    <div className="overflow-hidden rounded-clad-lg shadow-[0_2px_12px_var(--clad-shadow-layer)]">
      <iframe
        src={embed.src}
        title="Music player"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        style={{ height: embed.height }}
        className="w-full border-0"
      />
    </div>
  );
}

/* ── Map ── */

export function MapBlock({ config }: { config: MapBlockConfig }) {
  return (
    <div className="overflow-hidden rounded-clad-lg border border-clad-border shadow-[0_2px_12px_var(--clad-shadow-layer)]">
      <iframe
        src={mapEmbedUrl(config.address, config.zoom)}
        title={config.label ?? config.address}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-52 w-full border-0"
      />
      {config.label ? (
        <div className="flex items-center gap-2 border-t border-clad-border bg-clad-surface px-4 py-2.5 text-sm font-medium text-clad-ink">
          <MapPin className="h-4 w-4 text-clad-accent" weight="duotone" />
          {config.label}
        </div>
      ) : null}
    </div>
  );
}

/* ── Calendar / booking ── */

export function CalendarBlock({ config }: { config: CalendarBlockConfig }) {
  if (config.mode === "embed") {
    return (
      <div>
        {config.title ? (
          <h2 className="mb-2.5 text-center font-display text-lg font-bold tracking-tight text-clad-ink">
            {config.title}
          </h2>
        ) : null}
        <div className="overflow-hidden rounded-clad-lg border border-clad-border bg-clad-surface shadow-[0_2px_12px_var(--clad-shadow-layer)]">
          <iframe
            src={config.url}
            title={config.title ?? "Book a time"}
            loading="lazy"
            className="h-[480px] w-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <a
      href={config.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
    >
      <CalendarBlank className="h-4.5 w-4.5 text-clad-accent" weight="duotone" />
      {config.title ?? "Book a time"}
    </a>
  );
}
