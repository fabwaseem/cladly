import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { Avatar } from "@/components/ui/avatar";
import { baseSkinShellStyle } from "@/lib/skins/block-tokens";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.base — the Cladly house skin. Server component; no client JS shipped.
 * Palette is self-contained so it ignores the app theme entirely.
 */
export function BaseSkin({ profile }: SkinProps) {
  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-clad-canvas px-5 py-14 text-clad-ink"
      style={{
        ...baseSkinShellStyle(profile.accentColor),
        backgroundImage:
          "linear-gradient(var(--clad-grid) 1px, transparent 1px), linear-gradient(90deg, var(--clad-grid) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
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
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-clad-ink-muted">
            @{profile.username}
          </p>

          {profile.bio ? (
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-clad-ink-muted">
              {profile.bio}
            </p>
          ) : null}
        </div>

        <div className="skin-shell-base-panel mt-8">
          <p className="skin-shell-base-panel-label mb-3 text-center font-mono text-[10px] uppercase tracking-[0.35em] text-clad-ink-muted">
            Your links
          </p>
          <SkinBlocks
            profile={profile}
            empty={
              <p className="text-center text-sm text-clad-ink-muted">
                Nothing here yet.
              </p>
            }
          />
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
