"use client";

import { GearSix } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { ProfileDto } from "@/lib/api/types";
import { useUpdateProfile } from "@/lib/hooks/use-profile";

type PageSettingsPanelProps = {
  profile: ProfileDto;
};

function SettingRow({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  );
}

export function PageSettingsPanel({ profile }: PageSettingsPanelProps) {
  const updateProfile = useUpdateProfile();

  function handleHideBrandingChange(hideBranding: boolean) {
    updateProfile.mutate({ hideBranding });
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-clad-ink-muted">
        Fine-tune how your public page behaves. More options coming soon.
      </p>

      <Card className="space-y-5 p-5 sm:p-6">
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

        <SettingRow
          label="Hide Cladly branding"
          description='Removes the "made with cladly" link from the bottom of your page.'
          checked={profile.hideBranding}
          onCheckedChange={handleHideBrandingChange}
          disabled={updateProfile.isPending}
        />
      </Card>
    </div>
  );
}
