import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.brief — legal matter file on a desk. Cool paper, left counsel stripe,
 * and asymmetric letterhead — not a centered menu card.
 */
export function BriefSkin({ profile }: SkinProps) {
  const filed = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="skin-brief-root relative flex min-h-dvh flex-col bg-[#c8ccd4] px-4 py-8 text-[#22272e] sm:px-6 sm:py-12"
    >
      <div className="skin-brief-desk pointer-events-none absolute inset-0" aria-hidden />

      <main className="relative mx-auto w-full max-w-lg flex-1">
        <div
          className="skin-brief-document relative overflow-hidden shadow-[0_2px_0_rgba(34,39,46,0.06),0_28px_70px_rgba(34,39,46,0.18)]"
          style={{
            backgroundColor: "var(--skin-document-surface, #fbfaf7)",
            borderLeft: "4px solid var(--skin-accent)",
          }}
        >
          <div className="skin-brief-tab absolute -top-px left-8 border border-b-0 border-[#22272e]/12 bg-[#e8e2d6] px-4 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.28em] text-[#4d5564]">
            Matter file
          </div>

          <header className="border-b-2 border-[#22272e]/85 px-6 pb-7 pt-12 sm:px-9 sm:pb-8">
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.32em] text-[#7b8494]">
                  Counsel at law
                </p>
                <h1 className="mt-2 font-serif text-[clamp(1.5rem,5vw,2rem)] font-bold leading-tight tracking-tight">
                  {profile.displayName}
                </h1>
                <p className="mt-1.5 font-serif text-sm text-[#4d5564]">
                  Correspondence · intake · referrals
                </p>
              </div>

              <div className="shrink-0 text-right font-mono text-[10px] leading-relaxed text-[#7b8494]">
                <p>Ref. @{profile.username}</p>
                <p className="mt-1">{filed}</p>
              </div>
            </div>

            {profile.bio ? (
              <p className="mt-6 max-w-prose border-l-2 border-[#22272e]/15 pl-4 font-serif text-[15px] leading-relaxed text-[#4d5564]">
                {profile.bio}
              </p>
            ) : null}
          </header>

          <section className="px-6 py-8 sm:px-9">
            <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#22272e]/12 pb-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#7b8494]">
                Schedule of exhibits
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#9aa3b2]">
                Index
              </p>
            </div>

            <SkinBlocks
              profile={profile}
              empty={
                <p className="py-8 font-serif text-sm italic text-[#7b8494]">
                  No exhibits have been filed.
                </p>
              }
            />
          </section>

          <footer className="border-t border-[#22272e]/12 bg-[#f3f1ec]/50 px-6 py-7 sm:px-9">
            <div className="flex items-end justify-between gap-8">
              <div className="min-w-0 flex-1">
                <p
                  className="truncate font-serif text-lg italic"
                  style={{ color: "var(--skin-accent)" }}
                >
                  {profile.displayName}
                </p>
                <div className="mt-1 border-t border-[#22272e]/35" />
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-[#7b8494]">
                  Authorized signature
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-[10px] text-[#4d5564]">{filed}</p>
                <div className="mt-1 border-t border-[#22272e]/35" />
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-[#7b8494]">
                  Date stamped
                </p>
              </div>
            </div>
          </footer>
        </div>
      </main>

      <div className="relative mt-8 pb-2 pt-2">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="mx-auto block w-fit font-mono text-[10px] uppercase tracking-[0.22em] text-[#5c6573] transition-colors hover:text-[#22272e]"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </div>
    </SkinTokenShell>
  );
}
