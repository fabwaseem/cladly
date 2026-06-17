"use client";

import { CircleNotch, GearSix, Palette } from "@phosphor-icons/react";
import Link from "next/link";

import { SkinCustomizer } from "@/components/dashboard/skin-customizer/skin-customizer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import type { ProfileDto } from "@/lib/api/types";
import { usePlan } from "@/lib/hooks/use-plan";
import { mylinkTabHref } from "@/lib/dashboard/mylink-tabs";
import { isCustomSkinId } from "@/lib/skins/custom-skin-id";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { getSkinMeta } from "@/lib/skins/registry";
import type { SkinCustomizationDto } from "@/lib/skins/tokens";
import { toast } from "@/lib/toast";

type CustomizeViewProps = {
  profile: ProfileDto;
  onCustomizationChange?: (customization: SkinCustomizationDto | null) => void;
};

export function CustomizeView({
  profile,
  onCustomizationChange,
}: CustomizeViewProps) {
  const updateProfile = useUpdateProfile();
  const { canUse, billingEnabled } = usePlan();
  const { requireFeature, openUpgrade } = usePlanGate();
  const canSave = canUse("customSkinPreset");
  const activeLabel = isCustomSkinId(profile.skinId)
    ? (profile.skinCustomization?.name ?? "Custom skin")
    : getSkinMeta(profile.baseSkinId).name;

  function handleHideBrandingChange(hideBranding: boolean) {
    if (hideBranding && !canUse("hideBranding")) {
      requireFeature("hideBranding");
      return;
    }
    updateProfile.mutate(
      { hideBranding },
      {
        onSuccess: () =>
          toast.success(
            hideBranding ? "Cladly branding hidden" : "Cladly branding restored",
          ),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not update branding",
          ),
      },
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-clad-ink-muted">
        {canSave
          ? "Customize colors, fonts, layout, and backgrounds. Save to create a named custom skin that appears in your Skins tab."
          : "Try colors, fonts, layout, and backgrounds in the live preview. Upgrade to Pro to save custom skins."}
      </p>

      {!canSave && billingEnabled ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-clad-accent/20 bg-clad-accent-subtle/40 p-4">
          <div>
            <p className="text-sm font-medium text-clad-ink">Skin customization</p>
            <p className="mt-1 text-xs text-clad-ink-muted">
              Preview any look for free. Save custom skins and presets on Pro.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => openUpgrade({ feature: "customSkinPreset" })}
          >
            Upgrade to Pro
          </Button>
        </Card>
      ) : null}

      <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
            <Palette className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <p className="text-sm font-medium text-clad-ink">Active skin</p>
            <p className="text-xs text-clad-ink-muted">
              {isCustomSkinId(profile.skinId)
                ? `Custom · based on ${getSkinMeta(profile.baseSkinId).name}`
                : getSkinMeta(profile.baseSkinId).tagline}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">{activeLabel}</Badge>
          <Button variant="secondary" size="sm" asChild>
            <Link href={mylinkTabHref("Skins")} scroll={false} replace>
              Change skin
            </Link>
          </Button>
        </div>
      </Card>

      <SkinCustomizer
        profile={profile}
        onCustomizationChange={onCustomizationChange}
        embedded
      />
    </div>
  );
}
