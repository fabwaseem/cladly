import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { SkinProfileAvatarFace } from "@/components/skins/shared/skin-profile-avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.lens — darkroom contact sheet for photographers. Single-column frames
 * in block order, frame numbers, and minimal chrome on a black field.
 */
export function LensSkin({ profile }: SkinProps) {
  const year = new Date().getFullYear();

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="skin-lens-root relative flex min-h-dvh flex-col bg-[#080808] text-[#e8e4dc]"
    >
      <div className="skin-lens-vignette pointer-events-none absolute inset-0" aria-hidden />
      <div className="skin-lens-grain pointer-events-none absolute inset-0" aria-hidden />

      <main className="relative mx-auto flex w-full max-w-lg flex-1 flex-col px-5 py-10 sm:px-8 sm:py-14">
        <header className="skin-lens-masthead text-center">
          <div className="mx-auto mb-5 flex items-center justify-center gap-3">
            <span
              className="inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-sm border font-display text-sm font-bold"
              style={{
                borderColor: `color-mix(in srgb, var(--skin-accent) 45%, rgba(255,255,255,0.12))`,
                color: "var(--skin-accent)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              <SkinProfileAvatarFace
                profile={profile}
                className="flex h-full w-full items-center justify-center"
              />
            </span>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#6f6a61]">
            35mm · contact sheet · {year}
          </p>

          <h1 className="mt-4 font-display text-[clamp(1.75rem,6vw,2.5rem)] font-bold tracking-tight text-white">
            {profile.displayName}
          </h1>

          <p
            className="mt-2 font-mono text-[11px] uppercase tracking-[0.28em]"
            style={{ color: `color-mix(in srgb, var(--skin-accent) 80%, #8c877d)` }}
          >
            @{profile.username}
          </p>

          {profile.bio ? (
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#a8a297]">
              {profile.bio}
            </p>
          ) : null}
        </header>

        <section className="mt-10 flex-1">
          <div className="mb-5 flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#6f6a61]">
              Frames
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <SkinBlocks
            profile={profile}
            empty={
              <p className="py-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#6f6a61]">
                No frames developed yet.
              </p>
            }
          />
        </section>

        <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-[#5a554d]">
          Developed in the dark
        </p>
      </main>

      <footer className="relative px-5 pb-10 pt-4">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="mx-auto block w-fit font-mono text-xs text-[#6f6a61] transition-colors hover:text-[#e8e4dc]"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
