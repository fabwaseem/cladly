import { PlatformIcon } from "@/components/icons/platform-icon";
import { SkinBrandingLink } from "@/components/skins/skin-branding-link";
import { getInitials } from "@/components/ui/avatar";
import type { SkinProps } from "@/lib/skins/types";

/**
 * skin.rounds — clinical calm for doctors and clinics. Soft blues, a pulsing
 * "accepting patients" status, and the first link promoted to a booking CTA.
 */
export function RoundsSkin({ profile }: SkinProps) {
  const accent = profile.accentColor ?? "#2563eb";
  const [primaryLink, ...restLinks] = profile.links;

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center bg-[#f4f7fb] px-5 py-12 text-[#16243a]"
      style={{ "--rsk-accent": accent } as React.CSSProperties}
    >
      {/* medical cross pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(37,99,235,0.05) 0, rgba(37,99,235,0.05) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
      />

      <main className="relative w-full max-w-md">
        <div className="overflow-hidden rounded-3xl border border-[#dce6f3] bg-white shadow-[0_24px_60px_rgba(22,36,58,0.08)]">
          {/* header band */}
          <div
            className="h-20"
            style={{
              background:
                "linear-gradient(120deg, color-mix(in srgb, var(--rsk-accent) 14%, white), color-mix(in srgb, var(--rsk-accent) 5%, white))",
            }}
          />

          <div className="-mt-10 px-6 pb-7 sm:px-8">
            <div className="flex items-end justify-between gap-3">
              <span
                className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-[#eaf1fa] font-display text-2xl font-bold shadow-[0_8px_24px_rgba(22,36,58,0.12)]"
                style={{ color: "var(--rsk-accent)" }}
              >
                {getInitials(profile.displayName)}
              </span>

              {/* pulsing status */}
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
              style={{ color: "var(--rsk-accent)" }}
            >
              @{profile.username}
            </p>

            {profile.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-[#5a6b84]">
                {profile.bio}
              </p>
            ) : null}

            {/* primary booking CTA */}
            {primaryLink ? (
              <a
                href={primaryLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl px-5 py-4 text-sm font-bold text-white transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  background:
                    "linear-gradient(135deg, var(--rsk-accent), color-mix(in srgb, var(--rsk-accent) 75%, #60a5fa))",
                  boxShadow:
                    "0 12px 32px color-mix(in srgb, var(--rsk-accent) 35%, transparent)",
                }}
              >
                <PlatformIcon platform={primaryLink.platform} className="h-4.5 w-4.5" />
                {primaryLink.title}
              </a>
            ) : (
              <p className="mt-6 text-center text-sm text-[#5a6b84]">
                No links on file yet.
              </p>
            )}

            {/* remaining links */}
            {restLinks.length > 0 ? (
              <div className="mt-4 flex flex-col gap-2.5">
                {restLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-2xl border border-[#dce6f3] bg-[#f8fafd] px-4 py-3.5 text-sm font-semibold transition-all duration-200 hover:border-[color-mix(in_srgb,var(--rsk-accent)_40%,transparent)] hover:bg-white"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_1px_3px_rgba(22,36,58,0.08)]"
                      style={{ color: "var(--rsk-accent)" }}
                    >
                      <PlatformIcon platform={link.platform} className="h-4 w-4" />
                    </span>
                    <span className="flex-1 truncate">{link.title}</span>
                    <span
                      className="text-lg leading-none opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                      style={{ color: "var(--rsk-accent)" }}
                    >
                      ›
                    </span>
                  </a>
                ))}
              </div>
            ) : null}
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
          accentStyle={{ color: "var(--rsk-accent)" }}
        />
      </footer>
    </div>
  );
}
