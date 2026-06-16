import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinTokenShell } from "@/components/skins/shared/skin-token-shell";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { SkinProfileAvatarFace } from "@/components/skins/shared/skin-profile-avatar";
import type { BannerBlockConfig } from "@/lib/blocks/types";
import type { BioBlock, SkinProps } from "@/lib/skins/types";

function findFirstBanner(
  blocks: BioBlock[],
): { block: BioBlock & { type: "banner"; config: BannerBlockConfig }; id: string } | null {
  const block = blocks.find((b) => b.type === "banner");
  if (!block || block.type !== "banner") return null;
  return { block: block as BioBlock & { type: "banner"; config: BannerBlockConfig }, id: block.id };
}

/**
 * skin.stage — streamer neon deck. Single-column CTAs, glowing pills,
 * marquee ticker, and a perspective grid floor.
 */
export function StageSkin({ profile }: SkinProps) {
  const tickerBanner = findFirstBanner(profile.blocks);
  const tickerText = tickerBanner
    ? [tickerBanner.block.config.title, tickerBanner.block.config.message]
        .filter(Boolean)
        .join(" · ")
    : `${profile.displayName} is live — follow for more`;

  return (
    <SkinTokenShell
      skinId={profile.skinId}
      profile={profile}
      className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#08060f] px-5 py-12 text-[#efeaf6]"
    >
      <style>{`
        @keyframes ssk-spin { to { transform: rotate(360deg); } }
        @keyframes ssk-hue { 0%,100% { opacity: 0.9; } 50% { opacity: 0.55; } }
      `}</style>

      {/* neon haze */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 75% 45% at 50% -5%, color-mix(in srgb, var(--skin-accent) 26%, transparent), transparent 60%), radial-gradient(ellipse 50% 35% at 85% 60%, rgba(56,189,248,0.12), transparent 55%)",
        }}
      />
      {/* perspective grid floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        aria-hidden
        style={{
          background:
            "linear-gradient(transparent, color-mix(in srgb, var(--skin-accent) 7%, transparent)), repeating-linear-gradient(90deg, color-mix(in srgb, var(--skin-accent) 14%, transparent) 0 1px, transparent 1px 56px), repeating-linear-gradient(0deg, color-mix(in srgb, var(--skin-accent) 14%, transparent) 0 1px, transparent 1px 36px)",
          maskImage: "linear-gradient(transparent, black 70%)",
          WebkitMaskImage: "linear-gradient(transparent, black 70%)",
          transform: "perspective(420px) rotateX(48deg)",
          transformOrigin: "bottom",
        }}
      />

      <main className="relative mx-auto w-full max-w-lg">
        <div className="flex flex-col items-center text-center">
          {/* spinning conic border avatar */}
          <div className="relative h-24 w-24">
            <span
              aria-hidden
              className="absolute -inset-1 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--skin-accent), #38bdf8, #facc15, var(--skin-accent))",
                animation: "ssk-spin 4s linear infinite, ssk-hue 3s ease-in-out infinite",
                filter: "blur(6px)",
              }}
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--skin-accent), #38bdf8, #facc15, var(--skin-accent))",
                animation: "ssk-spin 4s linear infinite",
              }}
            />
            <SkinProfileAvatarFace
              profile={profile}
              className="absolute inset-[3px] flex items-center justify-center overflow-hidden rounded-full bg-[#100b1c] font-display text-2xl font-bold text-white"
            />
            {/* LIVE badge */}
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-md bg-[#f43f5e] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white shadow-[0_0_18px_rgba(244,63,94,0.7)]">
              Live
            </span>
          </div>

          <h1 className="mt-7 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {profile.displayName}
          </h1>
          <p
            className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em]"
            style={{ color: "var(--skin-accent)" }}
          >
            @{profile.username} · on air
          </p>

          {profile.bio ? (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b4aac6]">
              {profile.bio}
            </p>
          ) : null}
        </div>

        <div className="skin-stage-marquee mt-9" aria-hidden>
          <div className="skin-stage-marquee-track">
            <span>{tickerText}</span>
            <span>{tickerText}</span>
            <span>{tickerText}</span>
            <span>{tickerText}</span>
          </div>
        </div>

        <SkinBlocks
          profile={profile}
          className="mt-6"
          excludeBlockIds={tickerBanner ? [tickerBanner.id] : []}
          empty={
            <p className="text-center text-sm text-[#b4aac6]">
              Stream starting soon — no blocks yet.
            </p>
          }
        />

        <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.35em] text-[#7a6f8f]">
          ▶ Don&apos;t forget to follow
        </p>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#7a6f8f] transition-colors hover:text-white"
          accentStyle={{ color: "var(--skin-accent)" }}
        />
      </footer>
    </SkinTokenShell>
  );
}
