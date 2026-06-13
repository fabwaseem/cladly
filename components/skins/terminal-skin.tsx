import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.terminal — phosphor CRT look for developers. Server component; the
 * palette is self-contained so it ignores the app theme entirely.
 */
export function TerminalSkin({ profile }: SkinProps) {
  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="flex min-h-dvh flex-col items-center px-5 py-14 font-mono"
      decor={
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px), radial-gradient(ellipse 90% 70% at 50% 0%, color-mix(in srgb, var(--skin-accent) 9%, transparent), transparent 60%)",
          }}
        />
      }
    >
      <main
        className="relative mx-auto w-full"
        style={{ maxWidth: "var(--skin-content-width)" }}
      >
        <div className="overflow-hidden rounded-lg border shadow-[0_24px_64px_var(--skin-shadow)]" style={{ borderColor: "var(--skin-border)", backgroundColor: "var(--skin-surface-alt)" }}>
          <div
            className="flex items-center gap-1.5 border-b px-4 py-3"
            style={{
              borderColor: "var(--skin-border)",
              backgroundColor: "color-mix(in srgb, var(--skin-surface) 50%, transparent)",
            }}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span
              className="ml-3 truncate text-xs"
              style={{ color: "var(--skin-ink-muted)" }}
            >
              {profile.username}@cladly: ~
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs" style={{ color: "var(--skin-ink-muted)" }}>
              <span style={{ color: "var(--skin-accent)" }}>➜</span> ~ whoami
            </p>

            <h1
              className="mt-3 text-2xl font-bold tracking-tight"
              style={{ color: "var(--skin-ink)" }}
            >
              {profile.displayName}
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--skin-accent)" }}>
              @{profile.username}
            </p>

            {profile.bio ? (
              <p
                className="mt-4 border-l-2 pl-3 text-sm leading-relaxed"
                style={{
                  color: "var(--skin-ink-muted)",
                  borderColor:
                    "color-mix(in srgb, var(--skin-accent) 45%, transparent)",
                }}
              >
                {profile.bio}
              </p>
            ) : null}

            <SkinBlocks
              profile={profile}
              className="mt-3"
              sectionLabel={
                <p className="text-xs" style={{ color: "var(--skin-ink-muted)" }}>
                  <span style={{ color: "var(--skin-accent)" }}>➜</span> ~ ls
                  ./blocks
                </p>
              }
              empty={
                <p className="text-sm" style={{ color: "var(--skin-ink-muted)" }}>
                  ls: ./blocks: no entries found
                </p>
              }
            />

            <p
              className="mt-6 flex items-center gap-1 text-xs"
              style={{ color: "var(--skin-ink-muted)" }}
            >
              <span style={{ color: "var(--skin-accent)" }}>➜</span> ~
              <span
                className="ml-1 inline-block h-3.5 w-2 animate-pulse"
                style={{ backgroundColor: "var(--skin-accent)" }}
              />
            </p>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto w-full pt-12 text-center">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="text-xs transition-colors"
          style={{ color: "var(--skin-ink-muted)" }}
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
