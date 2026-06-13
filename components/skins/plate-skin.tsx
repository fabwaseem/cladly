import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.plate — bistro tasting menu. Dark dining room, pinned parchment card,
 * and dotted-leader menu lines.
 */
export function PlateSkin({ profile }: SkinProps) {
  const serviceDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="skin-plate-root relative flex min-h-dvh flex-col bg-[#1a1208] px-4 py-10 text-[#2b2118] sm:px-6 sm:py-14"
    >
      <div className="skin-plate-glow pointer-events-none absolute inset-0" aria-hidden />

      <main className="relative mx-auto w-full max-w-md flex-1">
        <div
          className="skin-plate-board overflow-hidden rounded-sm border shadow-[0_32px_80px_rgba(0,0,0,0.55)]"
          style={{
            backgroundColor: "var(--skin-board-surface, #faf3e8)",
            borderColor:
              "color-mix(in srgb, var(--skin-board-surface, #faf3e8) 15%, transparent)",
          }}
        >
          <div className="skin-plate-rail flex items-center justify-center gap-12 border-b border-[#2b2118]/10 bg-[#ede0cc] py-2.5">
            <span className="h-2 w-2 rounded-full bg-[#6d5d4b]/35 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]" />
            <span className="h-2 w-2 rounded-full bg-[#6d5d4b]/35 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]" />
          </div>

          <header className="border-b border-[#2b2118]/12 px-6 py-9 text-center sm:px-8">
            <p
              className="font-mono text-[10px] uppercase tracking-[0.4em]"
              style={{ color: "var(--skin-accent)" }}
            >
              Chef&apos;s table
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2rem,7vw,2.75rem)] font-bold leading-none tracking-tight">
              {profile.displayName}
            </h1>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.28em] text-[#8d7b66]">
              @{profile.username}
            </p>
            <p className="mt-4 font-serif text-xs italic text-[#6d5d4b]">{serviceDate}</p>

            {profile.bio ? (
              <p className="mx-auto mt-5 max-w-xs font-serif text-sm italic leading-relaxed text-[#6d5d4b]">
                &ldquo;{profile.bio}&rdquo;
              </p>
            ) : null}
          </header>

          <section className="px-6 py-8 sm:px-8">
            <div className="mb-6 flex items-center gap-3">
              <span
                className="font-mono text-[10px] uppercase tracking-[0.32em]"
                style={{ color: "var(--skin-accent)" }}
              >
                La carte
              </span>
              <span className="h-px flex-1 border-b border-dotted border-[#8d7b66]/45" />
            </div>

            <SkinBlocks
              profile={profile}
              empty={
                <p className="py-8 text-center font-serif text-sm italic text-[#8d7b66]">
                  The kitchen is preparing tonight&apos;s service.
                </p>
              }
            />
          </section>

          <footer className="border-t border-[#2b2118]/10 bg-[#f0e6d4]/60 px-6 py-4 text-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.35em] text-[#8d7b66]">
              Bon appétit
            </p>
          </footer>
        </div>
      </main>

      <div className="relative mt-8 pb-2 pt-4">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="mx-auto block w-fit font-mono text-[10px] uppercase tracking-[0.25em] text-[#faf3e8]/45 transition-colors hover:text-[#faf3e8]/80"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </div>
    </SkinTokenShell>
  );
}
