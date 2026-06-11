"use client";

import { Marquee } from "@/components/common/marquee";
import { FadeIn } from "@/components/common/motion";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { PRESET_PLATFORMS } from "@/lib/links/platforms";

const platforms = PRESET_PLATFORMS.slice(0, 22);

export function PlatformMarquee() {
  return (
    <section className="border-y border-clad-border bg-clad-surface-2/50 py-10">
      <FadeIn variant="fade">
        <p className="mb-7 text-center font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
          One link. Every platform your audience checks.
        </p>

        <Marquee speed={48} trackClassName="gap-3 pr-3">
          {platforms.map((platform) => (
            <span
              key={platform.id}
              className="flex shrink-0 items-center gap-2.5 rounded-full border border-clad-border bg-clad-surface px-4 py-2.5 text-sm font-medium text-clad-ink shadow-[0_1px_3px_var(--clad-shadow-layer)]"
            >
              <PlatformIcon platform={platform.id} className="h-4 w-4" />
              {platform.name}
            </span>
          ))}
        </Marquee>
      </FadeIn>
    </section>
  );
}
