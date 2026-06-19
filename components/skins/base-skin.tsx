import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinProfileAvatar } from "@/components/skins/shared/skin-profile-avatar";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.base — the Cladly house skin. Server component; no client JS shipped.
 * Palette is self-contained so it ignores the app theme entirely.
 */
export function BaseSkin({ profile }: SkinProps) {
  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center px-5 py-14"
      decor={
        <div
          className="pointer-events-none absolute inset-0 clad-hero-glow"
          aria-hidden
        />
      }
    >
      <main
        className="relative mx-auto w-full"
        style={{ maxWidth: "var(--skin-content-width)" }}
      >
        <div className="skin-profile-header">
          <div className="skin-profile-identity">
            <div className="skin-profile-identity-main">
              <SkinProfileAvatar profile={profile} />

              <div className="skin-profile-identity-text">
                <h1
                  className="mt-5 text-2xl"
                  style={{
                    fontFamily: "var(--skin-font-display)",
                    fontWeight: "var(--skin-weight-display)",
                    letterSpacing: "var(--skin-tracking-display)",
                    color: "var(--skin-ink)",
                  }}
                >
                  {profile.displayName}
                </h1>
                <p
                  className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: "var(--skin-ink-muted)" }}
                >
                  @{profile.username}
                </p>
              </div>
            </div>

            {profile.bio ? (
              <p
                className="skin-profile-bio mt-2 max-w-sm text-sm leading-relaxed"
                style={{
                  color: "var(--skin-ink-muted)",
                  lineHeight: "var(--skin-line-height-body)",
                }}
              >
                {profile.bio}
              </p>
            ) : null}
          </div>
        </div>

        <SkinBlocks
          className="mt-8 w-full"
          profile={profile}
          empty={
            <p
              className="text-center text-sm"
              style={{ color: "var(--skin-ink-muted)" }}
            >
              Nothing here yet.
            </p>
          }
        />
      </main>

      <footer className="relative mt-auto w-full pt-12 text-center">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs transition-colors"
          style={{ color: "var(--skin-ink-muted)" }}
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
