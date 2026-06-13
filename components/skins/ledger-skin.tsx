import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.ledger — a balance sheet for finance folks. Gridded paper, tabular
 * monospace figures, account numbers, and a stamped TOTAL row.
 */
export function LedgerSkin({ profile }: SkinProps) {
  const year = new Date().getFullYear();

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center bg-[#eef0ea] px-5 py-12 text-[#1f2a24]"
    >
      {/* graph paper grid */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgba(31,42,36,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(31,42,36,0.05) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <main className="relative mx-auto w-full max-w-md">
        <div className="border border-[#1f2a24]/20 bg-[#fbfcf8] shadow-[0_18px_48px_rgba(31,42,36,0.12)]">
          {/* document header */}
          <header className="border-b-2 border-[#1f2a24] px-6 py-6 sm:px-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#74806f]">
                  Statement of links · FY{year}
                </p>
                <h1 className="mt-2 truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {profile.displayName}
                </h1>
                <p className="mt-1 font-mono text-[11px] text-[#74806f]">
                  acct. @{profile.username}
                </p>
              </div>
              {/* verified stamp */}
              <span
                className="shrink-0 -rotate-6 rounded border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{
                  borderColor: "var(--skin-accent)",
                  color: "var(--skin-accent)",
                }}
                aria-hidden
              >
                Audited ✓
              </span>
            </div>

            {profile.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-[#54604f]">
                {profile.bio}
              </p>
            ) : null}
          </header>

          {/* the ledger table */}
          <div className="px-6 py-6 sm:px-8">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-[#1f2a24]/25 pb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#74806f]">
              <span>Entry</span>
              <span>Ref</span>
            </div>

            <SkinBlocks
              profile={profile}
              empty={
                <p className="py-8 text-center font-mono text-sm text-[#74806f]">
                  — nil entries recorded —
                </p>
              }
            />

            {profile.blocks.length > 0 ? (
              <>
                <div className="flex items-center justify-between border-t-2 border-[#1f2a24] py-3.5 font-mono text-sm font-bold">
                  <span className="uppercase tracking-[0.2em]">Total assets</span>
                  <span
                    className="tabular-nums"
                    style={{ color: "var(--skin-accent)" }}
                  >
                    {profile.blocks.length}.00
                  </span>
                </div>
                <div className="border-t border-[#1f2a24]" aria-hidden />
                <div className="mt-[3px] border-t border-[#1f2a24]" aria-hidden />
              </>
            ) : null}

            <p className="mt-5 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-[#74806f]">
              All figures in clicks · unaudited returns may vary
            </p>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#74806f] transition-colors hover:text-[#1f2a24]"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
