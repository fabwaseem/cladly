import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.terminal — phosphor CRT look for developers. Server component; the
 * palette is self-contained so it ignores the app theme entirely.
 */
export function TerminalSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#4ade80";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#070a07] px-5 py-14 font-mono text-[#c8d6c8]"
      style={{ "--tsk-accent": accent } as React.CSSProperties}
    >
      {/* scanlines + vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px), radial-gradient(ellipse 90% 70% at 50% 0%, color-mix(in srgb, var(--tsk-accent) 9%, transparent), transparent 60%)",
        }}
      />

      <main className="relative w-full max-w-md">
        {/* window chrome */}
        <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b100b] shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-3 truncate text-xs text-white/35">
              {profile.username}@cladly: ~
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs text-white/35">
              <span style={{ color: "var(--tsk-accent)" }}>➜</span> ~ whoami
            </p>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              {profile.displayName}
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--tsk-accent)" }}>
              @{profile.username}
            </p>

            {profile.bio ? (
              <p className="mt-4 border-l-2 pl-3 text-sm leading-relaxed text-[#9fb09f]" style={{ borderColor: "color-mix(in srgb, var(--tsk-accent) 45%, transparent)" }}>
                {profile.bio}
              </p>
            ) : null}

            <SkinBlocks
              profile={profile}
              className="mt-3"
              sectionLabel={
                <p className="text-xs text-white/35">
                  <span style={{ color: "var(--tsk-accent)" }}>➜</span> ~ ls ./blocks
                </p>
              }
              empty={
                <p className="text-sm text-white/35">ls: ./blocks: no entries found</p>
              }
            />

            <p className="mt-6 flex items-center gap-1 text-xs text-white/35">
              <span style={{ color: "var(--tsk-accent)" }}>➜</span> ~
              <span
                className="ml-1 inline-block h-3.5 w-2 animate-pulse"
                style={{ backgroundColor: "var(--tsk-accent)" }}
              />
            </p>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto pt-12">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="text-xs text-white/30 transition-colors hover:text-white/70"
          accentStyle={{ color: "var(--tsk-accent)" }}
        />
      </footer>
    </div>
  );
}
