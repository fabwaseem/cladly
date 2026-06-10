import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.ledger — a balance sheet for finance folks. Gridded paper, tabular
 * monospace figures, account numbers, and a stamped TOTAL row.
 */
export function LedgerSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#047857";
  const year = new Date().getFullYear();

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#eef0ea] px-5 py-12 text-[#1f2a24]"
      style={{ "--gsk-accent": accent } as React.CSSProperties}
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

      <main className="relative w-full max-w-md">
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
                  borderColor: "var(--gsk-accent)",
                  color: "var(--gsk-accent)",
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
          <div className="px-6 py-5 sm:px-8">
            <div className="flex items-baseline justify-between border-b border-[#1f2a24]/25 pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#74806f]">
              <span>Acct №</span>
              <span>Description</span>
              <span>Ref</span>
            </div>

            {profile.links.length === 0 ? (
              <p className="py-8 text-center font-mono text-sm text-[#74806f]">
                — nil entries recorded —
              </p>
            ) : (
              <div className="flex flex-col">
                {profile.links.map((link, index) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 border-b border-dashed border-[#1f2a24]/15 py-3.5 transition-colors duration-150 odd:bg-[#1f2a24]/[0.025] hover:bg-[color-mix(in_srgb,var(--gsk-accent)_7%,transparent)]"
                  >
                    <span className="w-14 shrink-0 font-mono text-xs tabular-nums text-[#74806f] transition-colors group-hover:text-[var(--gsk-accent)]">
                      {String(1000 + (index + 1) * 10)}
                    </span>
                    <PlatformIcon
                      platform={link.platform}
                      className="h-4 w-4 shrink-0 text-[#74806f] transition-colors group-hover:text-[var(--gsk-accent)]"
                    />
                    <span className="flex-1 truncate text-sm font-semibold group-hover:text-[var(--gsk-accent)]">
                      {link.title}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-[#74806f] transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--gsk-accent)]">
                      ↗
                    </span>
                  </a>
                ))}

                {/* TOTAL row */}
                <div className="flex items-center justify-between border-t-2 border-[#1f2a24] py-3.5 font-mono text-sm font-bold">
                  <span className="uppercase tracking-[0.2em]">Total assets</span>
                  <span
                    className="tabular-nums"
                    style={{ color: "var(--gsk-accent)" }}
                  >
                    {profile.links.length}.00
                  </span>
                </div>
                {/* double rule under total */}
                <div className="border-t border-[#1f2a24]" aria-hidden />
                <div className="mt-[3px] border-t border-[#1f2a24]" aria-hidden />
              </div>
            )}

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
          accentStyle={{ color: "var(--gsk-accent)" }}
        />
      </footer>
    </div>
  );
}
