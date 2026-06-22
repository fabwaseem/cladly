"use client";

import { useMemo } from "react";

import { PreviewModeProvider } from "@/components/bio/blocks/preview-block-context";
import { PhonePreviewFrame } from "@/components/dashboard/phone-preview-frame";
import { PhonePreviewSkin } from "@/components/dashboard/phone-preview-skin";
import {
  ProfileThemeShellClient,
  fontsFromTypography,
} from "@/components/skins/profile-theme-shell-client";
import { createOnboardingSkinPreviewProfile } from "@/lib/onboarding/skin-preview-demo";
import { resolveProfileSkin } from "@/lib/skins/resolve-profile-skin";
import { cn } from "@/lib/utils";

import "@/app/styles/phone-preview-frame.css";

type SkinPhonePreviewProps = {
  skinId: string;
  className?: string;
  variant?: "compact" | "showcase";
};

export function SkinPhonePreview({
  skinId,
  className,
  variant = "compact",
}: SkinPhonePreviewProps) {
  const profile = useMemo(() => createOnboardingSkinPreviewProfile(skinId), [skinId]);
  const previewSkin = useMemo(
    () => resolveProfileSkin(profile.skinId, profile.skinCustomization),
    [profile.skinCustomization, profile.skinId],
  );
  const previewFonts = fontsFromTypography(previewSkin.tokens.typography);

  return (
    <PreviewModeProvider>
      <PhonePreviewFrame variant={variant} blockInteraction className={className}>
        <ProfileThemeShellClient
          fontDisplay={previewFonts.fontDisplay}
          fontBody={previewFonts.fontBody}
          className="flex min-h-0 flex-col"
        >
          <PhonePreviewSkin
            skinId={profile.skinId}
            baseSkinId={previewSkin.baseSkinId}
            profile={profile}
          />
        </ProfileThemeShellClient>
      </PhonePreviewFrame>
    </PreviewModeProvider>
  );
}
