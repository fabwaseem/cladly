import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.form — high-energy training log for fitness coaches. Diagonal hazard
 * stripes, links as numbered sets, and a power bar that fills on hover.
 */
export function FormSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#a3e635";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#0d0f0a] px-5 py-12 text-[#eef2e6]"
      style={{ "--fsk-accent": accent } as React.CSSProperties}
    >
      {/* glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--fsk-accent) 14%, transparent), transparent 60%)",
        }}
      />

      <main className="relative w-full max-w-md">
        {/* hazard stripe top bar */}
        <div
          className="h-3 rounded-t-xl"
          aria-hidden
          style={{
            background:
              "repeating-linear-gradient(-45deg, var(--fsk-accent) 0 12px, transparent 12px 24px)",
            opacity: 0.85,
          }}
        />

        <div className="rounded-b-xl border border-white/10 border-t-0 bg-[#13160e] px-6 py-8 shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:px-8">
          <header className="flex items-center gap-5">
            <span
              className="flex h-18 w-18 shrink-0 -skew-x-3 items-center justify-center rounded-xl font-display text-2xl font-extrabold text-[#0d0f0a]"
              style={{
                background:
                  "linear-gradient(135deg, var(--fsk-accent), color-mix(in srgb, var(--fsk-accent) 60%, #34d399))",
                boxShadow:
                  "0 8px 32px color-mix(in srgb, var(--fsk-accent) 30%, transparent)",
              }}
            >
              {getInitials(profile.displayName)}
            </span>

            <div className="min-w-0">
              <p
                className="font-mono text-[10px] font-bold uppercase tracking-[0.3em]"
                style={{ color: "var(--fsk-accent)" }}
              >
                Day {String(new Date().getDate()).padStart(2, "0")} — Training
              </p>
              <h1 className="mt-1.5 truncate font-display text-2xl font-extrabold uppercase italic tracking-tight text-white sm:text-3xl">
                {profile.displayName}
              </h1>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[#9aa68a]">
                @{profile.username}
              </p>
            </div>
          </header>

          {profile.bio ? (
            <p
              className="mt-5 border-l-[3px] pl-4 text-sm leading-relaxed text-[#bcc7ab]"
              style={{ borderColor: "var(--fsk-accent)" }}
            >
              {profile.bio}
            </p>
          ) : null}

          {/* the program */}
          <div className="mt-7 flex items-center justify-between">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-[#9aa68a]">
              Today&apos;s program
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9aa68a]">
              {profile.links.length} sets
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {profile.links.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#9aa68a]">
                Rest day — no sets programmed.
              </p>
            ) : (
              profile.links.map((link, index) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] px-4 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--fsk-accent)_55%,transparent)]"
                >
                  {/* power bar fill */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-0 transition-[width] duration-300 ease-out group-hover:w-full"
                    style={{
                      background:
                        "linear-gradient(90deg, color-mix(in srgb, var(--fsk-accent) 16%, transparent), color-mix(in srgb, var(--fsk-accent) 5%, transparent))",
                    }}
                  />

                  <span className="relative flex items-center gap-4">
                    <span
                      className="font-display text-2xl font-extrabold italic tabular-nums leading-none"
                      style={{ color: "var(--fsk-accent)" }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="h-8 w-px bg-white/10" aria-hidden />
                    <PlatformIcon
                      platform={link.platform}
                      className="h-4.5 w-4.5 text-[#9aa68a] transition-colors group-hover:text-white"
                    />
                    <span className="flex-1 truncate text-sm font-bold uppercase tracking-wide text-[#eef2e6] group-hover:text-white">
                      {link.title}
                    </span>
                    <span
                      className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--fsk-accent)" }}
                    >
                      Go →
                    </span>
                  </span>
                </a>
              ))
            )}
          </div>

          <p className="mt-7 text-center font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-[#9aa68a]">
            No excuses <span style={{ color: "var(--fsk-accent)" }}>///</span> just reps
          </p>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#9aa68a] transition-colors hover:text-white"
          accentStyle={{ color: "var(--fsk-accent)" }}
        />
      </footer>
    </div>
  );
}
