"use client";

import { SkinPhonePreview } from "@/components/skins/skin-phone-preview";
import { cn } from "@/lib/utils";

type OnboardingSkinPreviewProps = {
  skinId: string;
  className?: string;
};

export function OnboardingSkinPreview({ skinId, className }: OnboardingSkinPreviewProps) {
  return (
    <SkinPhonePreview
      skinId={skinId}
      className={cn("onboarding-skin__phone", className)}
    />
  );
}
