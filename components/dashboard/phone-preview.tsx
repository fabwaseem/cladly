"use client";

import { BatteryFull, CellSignalFull, WifiHigh } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { PhonePreviewSkin } from "@/components/dashboard/phone-preview-skin";
import { ProfileThemeShellClient, fontsFromTypography } from "@/components/skins/profile-theme-shell-client";
import type { ProfileDto } from "@/lib/api/types";
import { bioLinksFromBlocks } from "@/lib/blocks/derive";
import { resolveProfileSkin } from "@/lib/skins/resolve-profile-skin";
import type { BioProfile } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

/** Reference mobile viewport — matches a standard iPhone logical width. */
const REFERENCE_WIDTH = 390;

function formatStatusBarTime(date = new Date()) {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function useStatusBarTime() {
  const [time, setTime] = useState(formatStatusBarTime);

  useEffect(() => {
    const tick = () => setTime(formatStatusBarTime());
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

type PhonePreviewProps = {
  profile: ProfileDto;
  className?: string;
};

export function PhonePreview({ profile, className }: PhonePreviewProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  /** Unzoomed min-height so the skin fills the bezel after CSS zoom. */
  const [minContentHeight, setMinContentHeight] = useState<number | null>(null);
  const statusTime = useStatusBarTime();

  const blocks = [...profile.blocks]
    .filter((block) => block.enabled)
    .sort((a, b) => a.position - b.position)
    .map(({ id, type, config }) => ({ id, type, config }) as BioProfile["blocks"][number]);

  const previewSkin = resolveProfileSkin(
    profile.skinId,
    profile.skinCustomization,
    profile.baseSkinId,
  );

  const bioProfile: BioProfile = {
    username: profile.username,
    displayName: profile.displayName ?? profile.username,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    skinId: profile.skinId,
    hideBranding: profile.hideBranding,
    skinCustomization: profile.skinCustomization,
    blocks,
    links: bioLinksFromBlocks(blocks),
    preview: true,
  };

  const previewFonts = fontsFromTypography(previewSkin.tokens.typography);

  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    const updateScale = () => {
      const width = screen.clientWidth;
      const height = screen.clientHeight;
      if (width > 0 && height > 0) {
        const nextScale = width / REFERENCE_WIDTH;
        setScale(nextScale);
        setMinContentHeight(height / nextScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  const prevHideBranding = useRef(profile.hideBranding);

  useEffect(() => {
    if (prevHideBranding.current === profile.hideBranding) return;
    prevHideBranding.current = profile.hideBranding;

    const screen = screenRef.current;
    if (!screen) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        screen.scrollTo({ top: screen.scrollHeight, behavior: "smooth" });
      });
    });
  }, [profile.hideBranding]);

  return (
    <div className={cn("relative mx-auto w-[290px] sm:w-[320px]", className)}>
      <div className="rounded-[3.2rem] bg-[#15120f] p-[10px] shadow-[0_30px_90px_rgba(0,0,0,0.38)] ring-1 ring-black/30">
        {/* side buttons */}
        <div
          className="absolute -left-[2px] top-[110px] h-8 w-[3px] rounded-l-md bg-[#2a2620]"
          aria-hidden
        />
        <div
          className="absolute -left-[2px] top-[150px] h-12 w-[3px] rounded-l-md bg-[#2a2620]"
          aria-hidden
        />
        <div
          className="absolute -right-[2px] top-[130px] h-16 w-[3px] rounded-r-md bg-[#2a2620]"
          aria-hidden
        />

        <div className="relative h-[580px] overflow-hidden rounded-[2.6rem] bg-clad-canvas sm:h-[640px]">
          {/* status bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-7 pt-4 text-white mix-blend-difference">
            <span className="text-[11px] font-semibold tracking-wide tabular-nums">
              {statusTime}
            </span>
            <span className="flex items-center gap-1">
              <CellSignalFull className="h-3.5 w-3.5" weight="fill" />
              <WifiHigh className="h-3.5 w-3.5" weight="bold" />
              <BatteryFull className="h-4 w-4" weight="fill" />
            </span>
          </div>

          {/* dynamic island */}
          <div
            className="pointer-events-none absolute left-1/2 top-3 z-30 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-black"
            aria-hidden
          />

          {/* live page — rendered at 390px then scaled to fit the bezel */}
          <div
            ref={screenRef}
            data-lenis-prevent
            className="phone-preview-screen h-full overflow-y-auto overflow-x-hidden overscroll-y-contain scrollbar-none"
          >
            <div
              className={cn(
                "phone-preview-content",
                scale === null && "invisible",
              )}
              style={
                scale !== null
                  ? {
                      width: REFERENCE_WIDTH,
                      minHeight: minContentHeight ?? undefined,
                      zoom: scale,
                    }
                  : { width: REFERENCE_WIDTH }
              }
            >
              <ProfileThemeShellClient
                fontDisplay={previewFonts.fontDisplay}
                fontBody={previewFonts.fontBody}
                className="min-h-full flex flex-1 flex-col"
              >
                <PhonePreviewSkin
                  key={`${profile.skinId}-${profile.skinCustomization?.id ?? "none"}`}
                  skinId={profile.skinId}
                  baseSkinId={previewSkin.baseSkinId}
                  profile={bioProfile}
                />
              </ProfileThemeShellClient>
            </div>
          </div>

          {/* home indicator */}
          <div
            className="pointer-events-none absolute bottom-2 left-1/2 z-20 h-1 w-28 -translate-x-1/2 rounded-full bg-white mix-blend-difference"
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}
