import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.atelier — editorial index for designers and creatives. Big type,
 * hairline rules, numbered rows. Server component with a fixed paper palette.
 */
export function AtelierSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#1d1a16";

  return (
    <div
      className="relative flex min-h-dvh flex-col bg-[#f4efe7] px-6 py-14 text-[#1d1a16] sm:px-10"
      style={{ "--ask-accent": accent } as React.CSSProperties}
    >
      <main className="mx-auto w-full max-w-xl">
        <header>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a8276]">
            Index — @{profile.username}
          </p>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
            {profile.displayName}
          </h1>

          {profile.bio ? (
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#5d564c]">
              {profile.bio}
            </p>
          ) : null}
        </header>

        <div className="mt-12">
          <div className="flex items-baseline justify-between border-b border-[#1d1a16] pb-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a8276]">
              Selected links
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#8a8276]">
              {String(profile.links.length).padStart(2, "0")}
            </span>
          </div>

          {profile.links.length === 0 ? (
            <p className="py-8 text-sm text-[#8a8276]">Nothing catalogued yet.</p>
          ) : (
            <ol>
              {profile.links.map((link, index) => (
                <li key={link.id} className="border-b border-[#1d1a16]/15">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-5 py-5 transition-colors"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#8a8276] transition-colors group-hover:text-[var(--ask-accent)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 truncate font-display text-xl font-bold tracking-tight transition-transform duration-200 group-hover:translate-x-1.5 sm:text-2xl">
                      {link.title}
                    </span>
                    <PlatformIcon
                      platform={link.platform}
                      className="h-4.5 w-4.5 text-[#8a8276] transition-colors group-hover:text-[var(--ask-accent)]"
                    />
                    <span
                      aria-hidden
                      className="font-display text-xl leading-none opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--ask-accent)" }}
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      </main>

      <footer className="mx-auto mt-auto w-full max-w-xl pt-16">
        <div className="flex items-center justify-between border-t border-[#1d1a16]/15 pt-5">
          <SkinBrandingLink
            hideBranding={profile.hideBranding}
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a8276] transition-colors hover:text-[#1d1a16]"
            plain
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a8276]">
            {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </div>
  );
}
