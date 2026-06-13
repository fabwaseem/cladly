"use client";

import { CircleNotch, GearSix, Palette } from "@phosphor-icons/react";
import Link from "next/link";

import { SkinCustomizer } from "@/components/dashboard/skin-customizer/skin-customizer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { ProfileDto } from "@/lib/api/types";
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
  const activeLabel = isCustomSkinId(profile.skinId)
    ? (profile.skinCustomization?.name ?? "Custom skin")
    : getSkinMeta(profile.baseSkinId).name;

  function handleHideBrandingChange(hideBranding: boolean) {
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
        Customize colors, fonts, layout, and backgrounds. Save to create a named
        custom skin that appears in your Skins tab.
      </p>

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

      <Card className="space-y-4 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
            <GearSix className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-clad-ink">
              Branding
            </h3>
            <p className="mt-0.5 text-sm text-clad-ink-muted">
              Control the Cladly footer on your live page.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-clad-ink">Hide Cladly branding</p>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Removes the &quot;made with cladly&quot; link from your page footer.
            </p>
          </div>
          <Switch
            checked={profile.hideBranding}
            onCheckedChange={handleHideBrandingChange}
            disabled={updateProfile.isPending}
            aria-label="Hide Cladly branding"
          />
        </div>
      </Card>
    </div>
  );
}
