import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { Avatar } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.base — the Cladly house skin. Server component; no client JS shipped.
 */
export function BaseSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? undefined;

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center px-5 py-14"
      style={accent ? ({ "--clad-accent": accent } as React.CSSProperties) : undefined}
    >
      <div
        className="pointer-events-none absolute inset-0 clad-hero-glow"
        aria-hidden
      />

      <main className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Avatar
            name={profile.displayName}
            size="lg"
            className="h-20 w-20 border-2 text-2xl shadow-[0_8px_32px_var(--clad-shadow-layer)]"
          />

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-clad-ink">
            {profile.displayName}
          </h1>

          {profile.bio ? (
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-clad-ink-muted">
              {profile.bio}
            </p>
          ) : null}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          {profile.links.length === 0 ? (
            <p className="text-center text-sm text-clad-ink-muted">
              No links here yet.
            </p>
          ) : (
            profile.links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 rounded-clad-md border border-clad-border-strong bg-clad-surface px-5 py-4 text-sm font-semibold text-clad-ink shadow-[0_2px_0_var(--clad-shadow-layer)] transition-all duration-200 hover:-translate-y-0.5 hover:border-clad-accent/40 hover:shadow-[0_8px_24px_var(--clad-shadow-layer)]"
              >
                <PlatformIcon platform={link.platform} className="h-4.5 w-4.5 opacity-80" />
                {link.title}
              </a>
            ))
          )}
        </div>
      </main>

      <footer className="relative mt-auto pt-12">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-clad-ink-muted transition-colors hover:text-clad-accent"
          accentClassName="font-medium text-clad-accent"
        />
      </footer>
    </div>
  );
}
