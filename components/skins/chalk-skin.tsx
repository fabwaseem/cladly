import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/** Hand-drawn chalk squiggle underline. */
function ChalkUnderline({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="140"
      height="8"
      viewBox="0 0 140 8"
      fill="none"
      aria-hidden
    >
      <path
        d="M2 5 C 20 2, 35 7, 52 4 S 85 2, 102 5 S 128 6, 138 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * skin.chalk — a classroom blackboard for educators. Chalk-dust texture,
 * hand-drawn underlines, and links written up as a numbered lesson plan
 * with tick boxes.
 */
export function ChalkSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#fde68a";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#2a3b33] px-5 py-12 text-[#e9ebe4]"
      style={{ "--csk-accent": accent } as React.CSSProperties}
    >
      {/* chalk dust + board shading */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 30% 20%, rgba(255,255,255,0.045), transparent 60%), radial-gradient(ellipse 60% 50% at 75% 80%, rgba(255,255,255,0.035), transparent 55%), radial-gradient(circle at 20% 70%, rgba(255,255,255,0.02) 0 2px, transparent 2px)",
        }}
      />

      <main className="relative w-full max-w-md">
        {/* wooden frame */}
        <div className="rounded-xl border-[10px] border-[#8a6240] bg-[#243730] p-6 shadow-[inset_0_2px_18px_rgba(0,0,0,0.45),0_24px_60px_rgba(0,0,0,0.4)] sm:p-8">
          <header className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#9fb0a4]">
              Today&apos;s class
            </p>

            <h1
              className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{ textShadow: "0 0 14px rgba(255,255,255,0.18)" }}
            >
              {profile.displayName}
            </h1>
            <ChalkUnderline className="mx-auto mt-2" />

            <p
              className="mt-3 font-mono text-[11px] uppercase tracking-[0.25em]"
              style={{ color: "var(--csk-accent)" }}
            >
              @{profile.username}
            </p>

            {profile.bio ? (
              <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#c3cdc2]">
                {profile.bio}
              </p>
            ) : null}
          </header>

          {/* lesson plan */}
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9fb0a4]">
                Lesson plan
              </p>
              <p className="font-mono text-[10px] tabular-nums text-[#9fb0a4]">
                pg. {profile.links.length}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {profile.links.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#9fb0a4]">
                  Class dismissed — nothing on the board yet.
                </p>
              ) : (
                profile.links.map((link, index) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3.5 rounded-lg border border-dashed border-white/25 px-4 py-3.5 transition-all duration-200 hover:border-solid hover:border-[color-mix(in_srgb,var(--csk-accent)_60%,transparent)] hover:bg-white/[0.04]"
                  >
                    {/* tick box that checks on hover */}
                    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-white/40">
                      <span
                        className="text-sm font-bold opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        style={{ color: "var(--csk-accent)" }}
                        aria-hidden
                      >
                        ✓
                      </span>
                    </span>

                    <span className="font-mono text-xs tabular-nums text-[#9fb0a4]">
                      {index + 1}.
                    </span>
                    <PlatformIcon
                      platform={link.platform}
                      className="h-4 w-4 text-[#9fb0a4] transition-colors group-hover:text-[var(--csk-accent)]"
                    />
                    <span className="flex-1 truncate text-sm font-semibold text-[#e9ebe4] group-hover:text-white">
                      {link.title}
                    </span>
                    <span
                      className="font-mono text-xs opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--csk-accent)" }}
                    >
                      →
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>

          <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-[#9fb0a4]">
            Homework: click everything ✎
          </p>
        </div>

        {/* chalk ledge */}
        <div className="mx-auto -mt-1 flex h-4 w-[88%] items-center justify-end gap-2 rounded-b-lg bg-[#76512f] px-4 shadow-[0_6px_16px_rgba(0,0,0,0.35)]">
          <span className="h-1.5 w-8 rounded-full bg-[#f5f2e8]/90" aria-hidden />
          <span
            className="h-1.5 w-5 rounded-full"
            style={{ backgroundColor: "var(--csk-accent)" }}
            aria-hidden
          />
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#9fb0a4] transition-colors hover:text-white"
          accentStyle={{ color: "var(--csk-accent)" }}
        />
      </footer>
    </div>
  );
}
