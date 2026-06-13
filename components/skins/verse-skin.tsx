import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.verse — a book page for writers and poets. Cream paper, a drop cap
 * on the bio, chaptered links with dotted leaders, and a folio footer.
 */
export function VerseSkin({ profile }: SkinProps) {
  const bio = profile.bio?.trim();

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center bg-[#efe8da] px-5 py-12 text-[#2e2418] sm:py-14"
    >
      {/* paper grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(rgba(46,36,24,0.04) 1px, transparent 1px)",
          backgroundSize: "5px 5px",
        }}
      />

      <main className="relative mx-auto w-full max-w-md">
        {/* the page */}
        <div
          className="skin-shell-verse-page relative px-7 py-10 shadow-[0_2px_3px_rgba(46,36,24,0.08),0_22px_55px_rgba(46,36,24,0.16)] sm:px-10 sm:py-12"
          style={{ backgroundColor: "var(--skin-page-surface, #faf5ea)" }}
        >
          {/* deckled spine edge */}
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-1.5"
            style={{
              background:
                "linear-gradient(90deg, rgba(46,36,24,0.18), transparent)",
            }}
          />

          <header className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#998a72]">
              Chapter one
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight">
              {profile.displayName}
            </h1>
            <p
              className="mt-2 font-serif text-sm italic"
              style={{ color: "var(--skin-accent)" }}
            >
              @{profile.username}
            </p>

            {/* fleuron divider */}
            <p
              className="mt-5 text-lg leading-none"
              style={{ color: "var(--skin-accent)" }}
              aria-hidden
            >
              ❦
            </p>
          </header>

          {/* bio with drop cap */}
          {bio ? (
            <p className="mt-6 font-serif text-[15px] leading-[1.85] text-[#54493a]">
              <span
                className="float-left mr-2 mt-1 font-serif text-5xl font-bold leading-[0.8]"
                style={{ color: "var(--skin-accent)" }}
                aria-hidden
              >
                {bio.charAt(0)}
              </span>
              {bio.slice(1)}
            </p>
          ) : null}

          {/* table of contents */}
          <div className="clear-both mt-9">
            <p className="text-center font-mono text-[10px] uppercase tracking-[0.4em] text-[#998a72]">
              Contents
            </p>

            <SkinBlocks
              profile={profile}
              className="mt-5"
              empty={
                <p className="mt-6 text-center font-serif text-sm italic text-[#998a72]">
                  The next page is still being written.
                </p>
              }
            />
          </div>

          <div className="mt-10 flex items-center justify-center gap-4 font-serif text-xs italic text-[#998a72]">
            <span className="w-10 border-t border-[#2e2418]/25" aria-hidden />
            <span>— {profile.blocks.length + 1} —</span>
            <span className="w-10 border-t border-[#2e2418]/25" aria-hidden />
          </div>
        </div>

        {/* stacked pages beneath */}
        <div
          className="mx-auto h-1.5 w-[96%] bg-[#f3ecdd] shadow-[0_2px_4px_rgba(46,36,24,0.1)]"
          aria-hidden
        />
        <div
          className="mx-auto h-1.5 w-[92%] bg-[#ece4d2] shadow-[0_3px_6px_rgba(46,36,24,0.12)]"
          aria-hidden
        />
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-serif text-xs italic text-[#998a72] transition-colors hover:text-[#2e2418]"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
