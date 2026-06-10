import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.blueprint — cyanotype drafting sheet for architects. White line work
 * on blueprint blue, dimension annotations, and a proper drawing title block.
 */
export function BlueprintSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#7dd3fc";
  const today = new Date();
  const drawingNo = `CL-${String(today.getFullYear()).slice(2)}${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#10366b] px-5 py-12 text-[#dbeafe]"
      style={{ "--bpk-accent": accent } as React.CSSProperties}
    >
      {/* drafting grid */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgba(219,234,254,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(219,234,254,0.07) 1px, transparent 1px), linear-gradient(rgba(219,234,254,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(219,234,254,0.04) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
        }}
      />

      <main className="relative w-full max-w-md">
        <div className="border-2 border-[#dbeafe]/60 bg-[#0e3161]/60 shadow-[0_24px_64px_rgba(4,18,42,0.55)]">
          {/* sheet margin frame */}
          <div className="m-2 border border-[#dbeafe]/30 px-5 py-7 sm:px-7">
            {/* dimension line over the name */}
            <div className="font-mono">
              <div
                className="flex items-center gap-1 text-[9px] uppercase tracking-[0.25em] text-[#93b4d8]"
                aria-hidden
              >
                <span>|←</span>
                <span className="flex-1 border-t border-dashed border-[#93b4d8]/60" />
                <span className="px-1">elev. A — profile</span>
                <span className="flex-1 border-t border-dashed border-[#93b4d8]/60" />
                <span>→|</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold uppercase tracking-[0.08em] text-white sm:text-4xl">
                {profile.displayName}
              </h1>
              <p
                className="mt-2 text-[11px] uppercase tracking-[0.3em]"
                style={{ color: "var(--bpk-accent)" }}
              >
                @{profile.username}
              </p>

              {profile.bio ? (
                <p className="mt-4 max-w-sm font-sans text-sm leading-relaxed normal-case tracking-normal text-[#b8cce6]">
                  {profile.bio}
                </p>
              ) : null}
            </div>

            {/* link schedule */}
            <div className="mt-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#93b4d8]">
                Schedule of openings
              </p>

              <div className="mt-3 flex flex-col gap-2.5">
                {profile.links.length === 0 ? (
                  <p className="py-6 text-center font-mono text-sm text-[#93b4d8]">
                    No details drawn at this scale.
                  </p>
                ) : (
                  profile.links.map((link, index) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative flex items-center gap-3.5 border border-[#dbeafe]/30 px-4 py-3.5 transition-all duration-200 hover:border-[var(--bpk-accent)] hover:bg-[#dbeafe]/[0.05]"
                    >
                      {/* corner registration marks */}
                      <span
                        aria-hidden
                        className="absolute -left-px -top-px h-2 w-2 border-l-2 border-t-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        style={{ borderColor: "var(--bpk-accent)" }}
                      />
                      <span
                        aria-hidden
                        className="absolute -bottom-px -right-px h-2 w-2 border-b-2 border-r-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        style={{ borderColor: "var(--bpk-accent)" }}
                      />

                      <span className="font-mono text-[10px] tabular-nums text-[#93b4d8] transition-colors group-hover:text-[var(--bpk-accent)]">
                        D-{String(index + 1).padStart(2, "0")}
                      </span>
                      <PlatformIcon
                        platform={link.platform}
                        className="h-4 w-4 text-[#93b4d8] transition-colors group-hover:text-[var(--bpk-accent)]"
                      />
                      <span className="flex-1 truncate text-sm font-semibold text-[#dbeafe] group-hover:text-white">
                        {link.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#93b4d8]/0 transition-colors duration-200 group-hover:text-[var(--bpk-accent)]">
                        open
                      </span>
                    </a>
                  ))
                )}
              </div>
            </div>

            {/* title block */}
            <div className="mt-9 border border-[#dbeafe]/40 font-mono text-[10px] uppercase">
              <div className="grid grid-cols-3 divide-x divide-[#dbeafe]/25">
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Drawn by</p>
                  <p className="mt-0.5 truncate tracking-[0.1em] text-white">
                    {profile.username}
                  </p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Scale</p>
                  <p className="mt-0.5 tracking-[0.1em] text-white">1:1</p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[8px] tracking-[0.2em] text-[#93b4d8]">Dwg №</p>
                  <p
                    className="mt-0.5 tracking-[0.1em]"
                    style={{ color: "var(--bpk-accent)" }}
                  >
                    {drawingNo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto pt-10">
        <SkinBrandingLink
          hideBranding={profile.hideBranding}
          className="font-mono text-xs text-[#93b4d8] transition-colors hover:text-white"
          accentStyle={{ color: "var(--bpk-accent)" }}
        />
      </footer>
    </div>
  );
}
