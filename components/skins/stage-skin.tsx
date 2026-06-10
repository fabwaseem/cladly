import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.stage — streamer neon for creators. Animated conic-gradient borders,
 * a LIVE badge, a perspective grid floor, and oversized glowing buttons.
 */
export function StageSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#e879f9";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#08060f] px-5 py-12 text-[#efeaf6]"
      style={{ "--ssk-accent": accent } as React.CSSProperties}
    >
      <style>{`
        @keyframes ssk-spin { to { transform: rotate(360deg); } }
        @keyframes ssk-hue { 0%,100% { opacity: 0.9; } 50% { opacity: 0.55; } }
      `}</style>

      {/* neon haze */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 75% 45% at 50% -5%, color-mix(in srgb, var(--ssk-accent) 26%, transparent), transparent 60%), radial-gradient(ellipse 50% 35% at 85% 60%, rgba(56,189,248,0.12), transparent 55%)",
        }}
      />
      {/* perspective grid floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        aria-hidden
        style={{
          background:
            "linear-gradient(transparent, color-mix(in srgb, var(--ssk-accent) 7%, transparent)), repeating-linear-gradient(90deg, color-mix(in srgb, var(--ssk-accent) 14%, transparent) 0 1px, transparent 1px 56px), repeating-linear-gradient(0deg, color-mix(in srgb, var(--ssk-accent) 14%, transparent) 0 1px, transparent 1px 36px)",
          maskImage: "linear-gradient(transparent, black 70%)",
          WebkitMaskImage: "linear-gradient(transparent, black 70%)",
          transform: "perspective(420px) rotateX(48deg)",
          transformOrigin: "bottom",
        }}
      />

      <main className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          {/* spinning conic border avatar */}
          <div className="relative h-24 w-24">
            <span
              aria-hidden
              className="absolute -inset-1 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--ssk-accent), #38bdf8, #facc15, var(--ssk-accent))",
                animation: "ssk-spin 4s linear infinite, ssk-hue 3s ease-in-out infinite",
                filter: "blur(6px)",
              }}
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--ssk-accent), #38bdf8, #facc15, var(--ssk-accent))",
                animation: "ssk-spin 4s linear infinite",
              }}
            />
            <span className="absolute inset-[3px] flex items-center justify-center rounded-full bg-[#100b1c] font-display text-2xl font-bold text-white">
              {getInitials(profile.displayName)}
            </span>
            {/* LIVE badge */}
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-md bg-[#f43f5e] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white shadow-[0_0_18px_rgba(244,63,94,0.7)]">
              Live
            </span>
          </div>

          <h1 className="mt-7 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {profile.displayName}
          </h1>
          <p
            className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em]"
            style={{ color: "var(--ssk-accent)" }}
          >
            @{profile.username} · on air
          </p>

          {profile.bio ? (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b4aac6]">
              {profile.bio}
            </p>
          ) : null}
        </div>

        <div className="mt-9 flex flex-col gap-4">
          {profile.links.length === 0 ? (
            <p className="text-center text-sm text-[#b4aac6]">
              Stream starting soon — no links yet.
            </p>
          ) : (
            profile.links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block rounded-2xl p-px transition-transform duration-200 hover:-translate-y-1"
                style={{
                  background:
                    "linear-gradient(120deg, color-mix(in srgb, var(--ssk-accent) 55%, transparent), rgba(56,189,248,0.35), color-mix(in srgb, var(--ssk-accent) 55%, transparent))",
                }}
              >
                <span className="flex items-center gap-3.5 rounded-[calc(1rem-1px)] bg-[#100b1c]/95 px-5 py-4.5 transition-colors duration-200 group-hover:bg-[#150e26]/95">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-shadow duration-200 group-hover:shadow-[0_0_24px_color-mix(in_srgb,var(--ssk-accent)_45%,transparent)]"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--ssk-accent) 16%, transparent)",
                      color: "var(--ssk-accent)",
                    }}
                  >
                    <PlatformIcon platform={link.platform} className="h-4.5 w-4.5" />
                  </span>
                  <span className="flex-1 truncate text-left text-[15px] font-bold text-white">
                    {link.title}
                  </span>
                  <span
                    className="text-lg leading-none opacity-40 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                    style={{ color: "var(--ssk-accent)" }}
                  >
                    ⇢
                  </span>
                </span>
              </a>
            ))
          )}
        </div>

        <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.35em] text-[#7a6f8f]">
          ▶ Don&apos;t forget to follow
        </p>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#7a6f8f] transition-colors hover:text-white"
          accentStyle={{ color: "var(--ssk-accent)" }}
        />
      </footer>
    </div>
  );
}
