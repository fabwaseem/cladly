import { SkinBlocks } from "@/components/skins/shared/skin-blocks";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.brief — letterhead restraint for lawyers and consultants. Engraved
 * serifs, hairline double rules, an embossed monogram seal, and links filed
 * as lettered exhibits.
 */
export function BriefSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#1e3a5f";

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#f2efe9] px-5 py-12 text-[#22272e] sm:py-16"
      style={{ "--bsk-accent": accent } as React.CSSProperties}
    >
      <main className="relative w-full max-w-md">
        <div className="bg-[#fbfaf7] px-7 py-10 shadow-[0_2px_4px_rgba(34,39,46,0.06),0_24px_60px_rgba(34,39,46,0.12)] sm:px-10">
          {/* letterhead */}
          <header className="text-center">
            {/* embossed seal */}
            <span
              className="inline-flex h-16 w-16 items-center justify-center rounded-full border font-serif text-lg font-bold tracking-widest"
              style={{
                borderColor: "color-mix(in srgb, var(--bsk-accent) 35%, transparent)",
                color: "var(--bsk-accent)",
                boxShadow:
                  "inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(34,39,46,0.12), 0 0 0 4px #fbfaf7, 0 0 0 5px color-mix(in srgb, var(--bsk-accent) 22%, transparent)",
              }}
            >
              {getInitials(profile.displayName)}
            </span>

            <h1 className="mt-6 font-serif text-3xl font-bold tracking-tight">
              {profile.displayName}
            </h1>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.35em] text-[#7b8494]">
              @{profile.username}
            </p>

            {/* double hairline rule */}
            <div className="mx-auto mt-6 w-44 border-t border-[#22272e]/50" aria-hidden />
            <div className="mx-auto mt-[3px] w-44 border-t border-[#22272e]/20" aria-hidden />

            {profile.bio ? (
              <p className="mx-auto mt-6 max-w-xs font-serif text-[15px] leading-relaxed text-[#4d5564]">
                {profile.bio}
              </p>
            ) : null}
          </header>

          {/* exhibits */}
          <div className="mt-9">
            <p className="text-center font-mono text-[10px] uppercase tracking-[0.35em] text-[#7b8494]">
              Index of exhibits
            </p>

            <SkinBlocks
              profile={profile}
              className="mt-5"
              empty={
                <p className="mt-6 text-center font-serif text-sm italic text-[#7b8494]">
                  No exhibits have been filed.
                </p>
              }
            />
          </div>

          {/* signature line */}
          <div className="mt-10 flex items-end justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p
                className="truncate font-serif text-xl italic"
                style={{ color: "var(--bsk-accent)" }}
              >
                {profile.displayName}
              </p>
              <div className="mt-1 border-t border-[#22272e]/30" />
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-[#7b8494]">
                Signature
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-serif text-sm text-[#4d5564]">
                {new Date().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <div className="mt-1 border-t border-[#22272e]/30" />
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-[#7b8494]">
                Dated
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#7b8494] transition-colors hover:text-[#22272e]"
          accentStyle={{ color: "var(--bsk-accent)" }}
        />
      </footer>
    </div>
  );
}
