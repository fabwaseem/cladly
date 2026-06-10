import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/** Sprocket hole strip for the film edges. */
function Sprockets() {
  return (
    <div
      className="flex shrink-0 flex-col justify-around py-2"
      aria-hidden
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <span
          key={index}
          className="mx-1.5 block h-2.5 w-2 rounded-[3px] bg-[#0c0c0c] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
        />
      ))}
    </div>
  );
}

/**
 * skin.lens — darkroom look for photographers. Links rendered as numbered
 * frames on a strip of 35mm film, complete with sprocket holes and f-stops.
 */
export function LensSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#f5c451";
  const apertures = ["f/1.4", "f/2", "f/2.8", "f/4", "f/5.6", "f/8", "f/11", "f/16"];

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#0c0c0c] px-5 py-14 text-[#e8e4dc]"
      style={{ "--lsk-accent": accent } as React.CSSProperties}
    >
      {/* vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 35%, transparent 55%, rgba(0,0,0,0.75))",
        }}
      />

      <main className="relative w-full max-w-md">
        {/* header — light-table caption style */}
        <header className="text-center">
          <span
            className="inline-flex h-20 w-20 items-center justify-center rounded-sm border-2 font-display text-2xl font-bold"
            style={{
              borderColor: "color-mix(in srgb, var(--lsk-accent) 55%, transparent)",
              color: "var(--lsk-accent)",
              boxShadow:
                "0 0 0 6px #161616, 0 0 40px color-mix(in srgb, var(--lsk-accent) 18%, transparent)",
            }}
          >
            {getInitials(profile.displayName)}
          </span>

          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
            {profile.displayName}
          </h1>
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.3em] text-[#8c877d]">
            @{profile.username} · 35mm
          </p>

          {profile.bio ? (
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#a8a297]">
              {profile.bio}
            </p>
          ) : null}
        </header>

        {/* film strip */}
        <div className="mt-10 overflow-hidden rounded-md bg-[#1a1a1a] shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
          <div className="flex">
            <Sprockets />

            <div className="flex min-w-0 flex-1 flex-col gap-2 py-3">
              {profile.links.length === 0 ? (
                <p className="px-2 py-8 text-center text-sm text-[#8c877d]">
                  No frames developed yet.
                </p>
              ) : (
                profile.links.map((link, index) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block overflow-hidden rounded-sm border border-white/10 bg-[#101010] px-4 py-4 transition-all duration-200 hover:border-[color-mix(in_srgb,var(--lsk-accent)_50%,transparent)] hover:bg-[#141414]"
                  >
                    <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6f6a61]">
                      <span>
                        Frame {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="transition-colors group-hover:text-[var(--lsk-accent)]"
                      >
                        {apertures[index % apertures.length]}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <PlatformIcon
                        platform={link.platform}
                        className="h-4.5 w-4.5 text-[#8c877d] transition-colors group-hover:text-[var(--lsk-accent)]"
                      />
                      <span className="flex-1 truncate text-sm font-semibold text-[#e8e4dc] group-hover:text-white">
                        {link.title}
                      </span>
                      <span
                        className="font-mono text-xs opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                        style={{ color: "var(--lsk-accent)" }}
                      >
                        ↗
                      </span>
                    </div>
                    {/* exposure flash on hover */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent transition-transform duration-500 group-hover:translate-x-full"
                    />
                  </a>
                ))
              )}
            </div>

            <Sprockets />
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-[#6f6a61]">
          Developed in the dark · {new Date().getFullYear()}
        </p>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#6f6a61] transition-colors hover:text-[#e8e4dc]"
          accentStyle={{ color: "var(--lsk-accent)" }}
        />
      </footer>
    </div>
  );
}
