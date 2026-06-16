import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { SkinProfileAvatarFace } from "@/components/skins/shared/skin-profile-avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.form — high-energy training log for fitness coaches. Diagonal hazard
 * stripes, links as numbered sets, and a power bar that fills on hover.
 */
export function FormSkin({ profile }: SkinProps) {
  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#0d0f0a] px-5 py-12 text-[#eef2e6]"
    >
      {/* glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--skin-accent) 14%, transparent), transparent 60%)",
        }}
      />

      <main className="relative mx-auto w-full max-w-md">
        {/* hazard stripe top bar */}
        <div
          className="h-3 rounded-t-xl"
          aria-hidden
          style={{
            background:
              "repeating-linear-gradient(-45deg, var(--skin-accent) 0 12px, transparent 12px 24px)",
            opacity: 0.85,
          }}
        />

        <div className="rounded-b-xl border border-white/10 border-t-0 bg-[#13160e] px-6 py-8 shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:px-8">
          <header className="flex items-center gap-5">
            <span
              className="flex h-18 w-18 shrink-0 -skew-x-3 items-center justify-center overflow-hidden rounded-xl font-display text-2xl font-extrabold text-[#0d0f0a]"
              style={{
                background:
                  "linear-gradient(135deg, var(--skin-accent), color-mix(in srgb, var(--skin-accent) 60%, #34d399))",
                boxShadow:
                  "0 8px 32px color-mix(in srgb, var(--skin-accent) 30%, transparent)",
              }}
            >
              <SkinProfileAvatarFace
                profile={profile}
                className="flex h-full w-full skew-x-3 items-center justify-center"
              />
            </span>

            <div className="min-w-0">
              <p
                className="font-mono text-[10px] font-bold uppercase tracking-[0.3em]"
                style={{ color: "var(--skin-accent)" }}
              >
                Day {String(new Date().getDate()).padStart(2, "0")} — Training
              </p>
              <h1 className="mt-1.5 truncate font-display text-2xl font-extrabold uppercase italic tracking-tight text-white sm:text-3xl">
                {profile.displayName}
              </h1>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[#9aa68a]">
                @{profile.username}
              </p>
            </div>
          </header>

          {profile.bio ? (
            <p
              className="mt-5 border-l-[3px] pl-4 text-sm leading-relaxed text-[#bcc7ab]"
              style={{ borderColor: "var(--skin-accent)" }}
            >
              {profile.bio}
            </p>
          ) : null}

          {/* the program */}
          <div className="mt-7 flex items-center justify-between">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-[#9aa68a]">
              Today&apos;s program
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9aa68a]">
              {profile.blocks.length} sets
            </p>
          </div>

          <div className="skin-form-progress mt-3" aria-hidden>
            <div
              className="skin-form-progress-bar"
              style={{
                width: `${Math.min(100, Math.max(12, (profile.blocks.length / 8) * 100))}%`,
              }}
            />
          </div>

          <SkinBlocks
            profile={profile}
            className="mt-3"
            empty={
              <p className="py-6 text-center text-sm text-[#9aa68a]">
                Rest day — no sets programmed.
              </p>
            }
          />

          <p className="mt-7 text-center font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-[#9aa68a]">
            No excuses <span style={{ color: "var(--skin-accent)" }}>///</span> just reps
          </p>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#9aa68a] transition-colors hover:text-white"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
