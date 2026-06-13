import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.atelier — editorial portfolio for designers. Playfair hero and
 * thumbnail index of links and blocks in page order.
 */
export function AtelierSkin({ profile }: SkinProps) {
  const year = new Date().getFullYear();

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="skin-atelier-root relative min-h-dvh bg-[#FAFAF9] text-[#1C1917]"
    >
      <div className="skin-atelier-guides pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto flex min-h-dvh max-w-3xl flex-col px-6 py-12 sm:px-10 sm:py-16 lg:max-w-4xl">
        {/* Masthead */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#78716C]">
            Studio
            <span className="mx-2 text-[#D6D3D1]">/</span>
            @{profile.username}
          </p>
          <span
            className="rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em]"
            style={{
              borderColor: `color-mix(in srgb, var(--skin-accent) 45%, #E7E5E4)`,
              color: "var(--skin-accent)",
              background: `color-mix(in srgb, var(--skin-accent) 6%, white)`,
            }}
          >
            Open for projects
          </span>
        </header>

        {/* Hero */}
        <div className="skin-atelier-hero mt-12 sm:mt-16">
          <h1
            className="text-[clamp(2.75rem,9vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-[#1C1917]"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            {profile.displayName}
          </h1>

          {profile.bio ? (
            <p
              className="mt-6 max-w-xl text-base leading-[1.75] text-[#57534E] sm:text-[1.05rem]"
              style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
            >
              {profile.bio}
            </p>
          ) : null}
        </div>

        {/* Index */}
        <section className="mt-12 flex-1 sm:mt-16">
          <div className="flex items-end justify-between gap-4 border-b border-[#1C1917]/12 pb-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#78716C]">
              Index
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-[#A8A29E]">{year}</span>
          </div>

          <SkinBlocks
            profile={profile}
            className="mt-6"
            empty={
              <p className="py-10 text-sm text-[#78716C]">Nothing in the index yet.</p>
            }
          />
        </section>

        <footer className="mt-16 border-t border-[#1C1917]/10 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SkinBrandingLink
              hideBranding={profile.hideBranding}
              className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#78716C] transition-colors hover:text-[#1C1917]"
              plain
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#A8A29E]">
              Atelier
            </span>
          </div>
        </footer>
      </div>
    </SkinTokenShell>
  );
}
