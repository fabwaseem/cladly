import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { SkinProfileAvatarFace } from "@/components/skins/shared/skin-profile-avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.encore — stage-light look for musicians and performers. Deep dark
 * canvas, neon glow, glassy pill links. Server component; fixed palette.
 */
export function EncoreSkin({ profile }: SkinProps) {
  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#0a0612] px-5 py-14 text-[#ece7f4]"
    >
      {/* stage lights */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--skin-accent) 28%, transparent), transparent 60%), radial-gradient(ellipse 40% 35% at 12% 30%, rgba(56,89,255,0.18), transparent 55%), radial-gradient(ellipse 40% 35% at 88% 38%, rgba(255,73,148,0.14), transparent 55%)",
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

      <main
        className="relative mx-auto w-full"
        style={{ maxWidth: "var(--skin-content-width)" }}
      >
        <div className="skin-profile-header">
          <div className="skin-profile-identity">
            <div className="skin-profile-identity-main">
              {/* gradient ring avatar + radial spotlight */}
              <div
                className="skin-shell-encore-spotlight rounded-full p-[3px]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--skin-accent), rgba(255,73,148,0.9), rgba(56,89,255,0.9))",
                  boxShadow:
                    "0 0 48px color-mix(in srgb, var(--skin-accent) 35%, transparent)",
                }}
              >
                <SkinProfileAvatarFace
                  profile={profile}
                  className="skin-profile-avatar flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#140d20] font-display text-2xl font-bold text-white"
                />
              </div>

              <div className="skin-profile-identity-text">
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
                  {profile.displayName}
                </h1>

                <p
                  className="mt-1.5 font-mono text-xs uppercase tracking-[0.25em]"
                  style={{ color: "var(--skin-accent)" }}
                >
                  @{profile.username}
                </p>
              </div>
            </div>

            {profile.bio ? (
              <p className="skin-profile-bio mt-4 max-w-sm text-sm leading-relaxed text-[#b3abc4]">
                {profile.bio}
              </p>
            ) : null}
          </div>
        </div>

        <SkinBlocks
          profile={profile}
          className="mt-9"
          empty={
            <p className="text-center text-sm text-[#b3abc4]">
              The setlist is empty for now.
            </p>
          }
        />
      </main>

      <footer className="relative mt-auto w-full pt-12 text-center">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-white/35 transition-colors hover:text-white/80"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
