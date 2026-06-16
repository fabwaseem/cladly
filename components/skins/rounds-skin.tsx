import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { SkinProfileAvatarFace } from "@/components/skins/shared/skin-profile-avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.rounds — clinical calm for doctors and clinics. Soft blues, a pulsing
 * "accepting patients" status, and a single-column care options stack.
 */
export function RoundsSkin({ profile }: SkinProps) {
  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center bg-[#f4f7fb] px-5 py-12 text-[#16243a]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(37,99,235,0.05) 0, rgba(37,99,235,0.05) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
      />

      <main className="relative mx-auto w-full max-w-md">
        <div className="overflow-hidden rounded-3xl border border-[#dce6f3] bg-white shadow-[0_24px_60px_rgba(22,36,58,0.08)]">
          <div
            className="h-20"
            style={{
              background:
                "linear-gradient(120deg, color-mix(in srgb, var(--skin-accent) 14%, white), color-mix(in srgb, var(--skin-accent) 5%, white))",
            }}
          />

          <div className="-mt-10 px-6 pb-7 sm:px-8">
            <div className="flex items-end justify-between gap-3">
              <SkinProfileAvatarFace
                profile={profile}
                className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#eaf1fa] font-display text-2xl font-bold shadow-[0_8px_24px_rgba(22,36,58,0.12)]"
                imageClassName="rounded-xl"
              />

              <span className="mb-1 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Accepting patients
              </span>
            </div>

            <h1 className="mt-5 font-display text-2xl font-bold tracking-tight">
              {profile.displayName}
            </h1>
            <p
              className="mt-1 text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--skin-accent)" }}
            >
              @{profile.username}
            </p>

            {profile.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-[#5a6b84]">
                {profile.bio}
              </p>
            ) : null}

            <p className="mt-6 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8da1bb]">
              Care options
            </p>

            <SkinBlocks
              profile={profile}
              className="mt-3"
              empty={
                <p className="text-center text-sm text-[#5a6b84]">
                  No blocks on file yet.
                </p>
              }
            />
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-[#8da1bb]">
          ✚ Care, one tap away
        </p>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="text-xs text-[#8da1bb] transition-colors hover:text-[#16243a]"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
