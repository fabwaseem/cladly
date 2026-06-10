import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.encore — stage-light look for musicians and performers. Deep dark
 * canvas, neon glow, glassy pill links. Server component; fixed palette.
 */
export function EncoreSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#c084fc";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#0a0612] px-5 py-14 text-[#ece7f4]"
      style={{ "--esk-accent": accent } as React.CSSProperties}
    >
      {/* stage lights */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--esk-accent) 28%, transparent), transparent 60%), radial-gradient(ellipse 40% 35% at 12% 30%, rgba(56,89,255,0.18), transparent 55%), radial-gradient(ellipse 40% 35% at 88% 38%, rgba(255,73,148,0.14), transparent 55%)",
        }}
      />
      {/* grain-ish dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      <main className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          {/* gradient ring avatar */}
          <div
            className="rounded-full p-[3px]"
            style={{
              background:
                "linear-gradient(135deg, var(--esk-accent), rgba(255,73,148,0.9), rgba(56,89,255,0.9))",
              boxShadow:
                "0 0 48px color-mix(in srgb, var(--esk-accent) 35%, transparent)",
            }}
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#140d20] font-display text-2xl font-bold text-white">
              {getInitials(profile.displayName)}
            </span>
          </div>

          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
            {profile.displayName}
          </h1>

          <p
            className="mt-1.5 font-mono text-xs uppercase tracking-[0.25em]"
            style={{ color: "var(--esk-accent)" }}
          >
            @{profile.username}
          </p>

          {profile.bio ? (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b3abc4]">
              {profile.bio}
            </p>
          ) : null}
        </div>

        <div className="mt-9 flex flex-col gap-3.5">
          {profile.links.length === 0 ? (
            <p className="text-center text-sm text-[#b3abc4]">
              The setlist is empty for now.
            </p>
          ) : (
            profile.links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center gap-3 overflow-hidden rounded-full border border-white/12 bg-white/[0.05] px-6 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--esk-accent)_55%,transparent)] hover:bg-white/[0.08] hover:shadow-[0_8px_40px_color-mix(in_srgb,var(--esk-accent)_30%,transparent)]"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--esk-accent) 18%, transparent)",
                    color: "var(--esk-accent)",
                  }}
                >
                  <PlatformIcon platform={link.platform} className="h-4 w-4" />
                </span>
                <span className="flex-1 truncate text-center">{link.title}</span>
                <span className="w-8 shrink-0 text-right text-white/0 transition-colors group-hover:text-white/60">
                  →
                </span>
              </a>
            ))
          )}
        </div>
      </main>

      <footer className="relative mt-auto pt-12">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-white/35 transition-colors hover:text-white/80"
          accentStyle={{ color: "var(--esk-accent)" }}
        />
      </footer>
    </div>
  );
}
