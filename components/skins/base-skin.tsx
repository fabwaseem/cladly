import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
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
      style={
        accent
          ? ({ "--clad-accent": accent } as React.CSSProperties)
          : undefined
      }
    >
      <div
        className="pointer-events-none absolute inset-0 clad-hero-glow"
        aria-hidden
      />

      <main className="relative w-full max-w-lg">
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

        <SkinBlocks
          profile={profile}
          className="mt-8"
          empty={
            <p className="text-center text-sm text-clad-ink-muted">
              Nothing here yet.
            </p>
          }
        />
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
