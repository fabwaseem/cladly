import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.blueprint — cyanotype drafting sheet for architects. White line work
 * on blueprint blue, dimension annotations, and a proper drawing title block.
 */
export function BlueprintSkin({ profile }: SkinProps) {
  const today = new Date();
  const drawingNo = `CL-${String(today.getFullYear()).slice(2)}${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center bg-[#10366b] px-5 py-12 text-[#dbeafe]"
    >
      {/* drafting grid */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgba(219,234,254,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(219,234,254,0.07) 1px, transparent 1px), linear-gradient(rgba(219,234,254,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(219,234,254,0.04) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
        }}
      />

      <main className="relative mx-auto w-full max-w-lg">
        <div className="skin-shell-blueprint-sheet relative border-2 border-[#dbeafe]/60 bg-[#0e3161]/60 shadow-[0_24px_64px_rgba(4,18,42,0.55)]">
          <span
            className="skin-shell-blueprint-rev pointer-events-none absolute right-4 top-4 -rotate-12 rounded border-2 border-[#dbeafe]/50 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#dbeafe]/80"
            aria-hidden
          >
            Rev {drawingNo}
          </span>
          {/* sheet margin frame */}
          <div className="m-2 border border-[#dbeafe]/30 px-5 py-7 sm:px-7">
            {/* dimension line over the name */}
            <div className="font-mono">
              <div
                className="flex items-center gap-1 text-[9px] uppercase tracking-[0.25em] text-[#93b4d8]"
                aria-hidden
              >
                <span>|←</span>
                <span className="flex-1 border-t border-dashed border-[#93b4d8]/60" />
                <span className="px-1">elev. A — profile</span>
                <span className="flex-1 border-t border-dashed border-[#93b4d8]/60" />
                <span>→|</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold uppercase tracking-[0.08em] text-white sm:text-4xl">
                {profile.displayName}
              </h1>
              <p
                className="mt-2 text-[11px] uppercase tracking-[0.3em]"
                style={{ color: "var(--skin-accent)" }}
              >
                @{profile.username}
              </p>

              {profile.bio ? (
                <p className="mt-4 max-w-sm font-sans text-sm leading-relaxed normal-case tracking-normal text-[#b8cce6]">
                  {profile.bio}
                </p>
              ) : null}
            </div>

            {/* link schedule */}
            <div className="mt-8">
              <SkinBlocks
                profile={profile}
                sectionLabel={
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#93b4d8]">
                    Schedule of openings
                  </p>
                }
                empty={
                  <p className="py-6 text-center font-mono text-sm text-[#93b4d8]">
                    No details drawn at this scale.
                  </p>
                }
              />
            </div>

            {/* title block */}
            <div className="mt-9 border border-[#dbeafe]/40 font-mono text-[10px] uppercase">
              <div className="grid grid-cols-3 divide-x divide-[#dbeafe]/25">
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Drawn by</p>
                  <p className="mt-0.5 truncate tracking-[0.1em] text-white">
                    {profile.username}
                  </p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Scale</p>
                  <p className="mt-0.5 tracking-[0.1em] text-white">1:1</p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Dwg №</p>
                  <p
                    className="mt-0.5 tracking-[0.1em]"
                    style={{ color: "var(--skin-accent)" }}
                  >
                    {drawingNo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#93b4d8] transition-colors hover:text-white"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
