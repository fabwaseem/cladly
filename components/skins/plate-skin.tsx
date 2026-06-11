import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.plate — a restaurant menu for chefs. Serif headings, dotted leader
 * lines, and links plated as numbered courses.
 */
export function PlateSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#b4530a";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#f7f1e5] px-5 py-12 text-[#2b2118] sm:py-14"
      style={{ "--psk-accent": accent } as React.CSSProperties}
    >
      {/* linen texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(43,33,24,0.022) 0 2px, transparent 2px 6px)",
        }}
      />

      <main className="relative w-full max-w-md">
        <div className="border-[3px] border-double border-[#2b2118]/35 bg-[#fdfaf3] px-6 py-9 shadow-[0_20px_50px_rgba(43,33,24,0.12)] sm:px-9">
          {/* menu header */}
          <header className="text-center">
            <p
              className="font-mono text-[10px] uppercase tracking-[0.35em]"
              style={{ color: "var(--psk-accent)" }}
            >
              ✦ Établissement ✦
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight">
              {profile.displayName}
            </h1>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[#8d7b66]">
              @{profile.username}
            </p>

            {profile.bio ? (
              <p className="mx-auto mt-4 max-w-xs font-serif text-sm italic leading-relaxed text-[#6d5d4b]">
                “{profile.bio}”
              </p>
            ) : null}

            {/* wavy divider */}
            <svg
              className="mx-auto mt-6"
              width="120"
              height="10"
              viewBox="0 0 120 10"
              fill="none"
              aria-hidden
            >
              <path
                d="M0 5 Q 7.5 0, 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5"
                stroke="var(--psk-accent)"
                strokeWidth="1.5"
                opacity="0.6"
              />
            </svg>
          </header>

          {/* courses */}
          <div className="mt-8">
            <p className="text-center font-mono text-[10px] uppercase tracking-[0.35em] text-[#8d7b66]">
              La carte du jour
            </p>

            <SkinBlocks
              profile={profile}
              className="mt-6"
              empty={
                <p className="mt-6 text-center font-serif text-sm italic text-[#8d7b66]">
                  The kitchen is preparing. Check back soon.
                </p>
              }
            />
          </div>

          {/* menu footer */}
          <p className="mt-9 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-[#8d7b66]">
            ✦ Bon appétit ✦
          </p>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#8d7b66] transition-colors hover:text-[#2b2118]"
          accentStyle={{ color: "var(--psk-accent)" }}
        />
      </footer>
    </div>
  );
}
