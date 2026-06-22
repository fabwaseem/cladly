"use client";

import { useEffect, useRef } from "react";

import { PhonePreviewFrame } from "@/components/dashboard/phone-preview-frame";
import { PhonePreviewSkin } from "@/components/dashboard/phone-preview-skin";
import { ProfileThemeShellClient, fontsFromTypography } from "@/components/skins/profile-theme-shell-client";
import type { ProfileDto } from "@/lib/api/types";
import { bioLinksFromBlocks } from "@/lib/blocks/derive";
import { resolveProfileSkin } from "@/lib/skins/resolve-profile-skin";
import type { BioProfile } from "@/lib/skins/types";
import { cn } from "@/lib/utils";

import "@/app/styles/phone-preview-frame.css";

type PhonePreviewProps = {
  profile: ProfileDto;
  className?: string;
};

export function PhonePreview({ profile, className }: PhonePreviewProps) {
  const prevHideBranding = useRef(profile.hideBranding);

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

  useEffect(() => {
    if (prevHideBranding.current === profile.hideBranding) return;
    prevHideBranding.current = profile.hideBranding;

    const screen = document.querySelector<HTMLElement>(
      `[data-phone-preview-id="${profile.id}"] .phone-preview-screen`,
    );
    if (!screen) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        screen.scrollTo({ top: screen.scrollHeight, behavior: "smooth" });
      });
    });
  }, [profile.hideBranding, profile.id]);

  return (
    <div
      data-phone-preview-id={profile.id}
      className={cn("relative mx-auto w-[290px] sm:w-[320px]", className)}
    >
      <PhonePreviewFrame>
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
      </PhonePreviewFrame>
    </div>
  );
}
