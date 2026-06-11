"use client";

import {
  CircleNotch,
  EnvelopeSimple,
  GearSix,
  PaintBrush,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";

import { FontSelect } from "@/components/dashboard/font-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_ACCENT_PRESETS } from "@/lib/fonts/profile-font-meta";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { updateProfileSchema } from "@/lib/validations/profile";

export type AppearancePreviewData = {
  fontId: string;
  accentColor: string | null;
};

type PageSettingsPanelProps = {
  profile: ProfileDto;
  onPreviewChange?: (preview: AppearancePreviewData) => void;
};

type AppearanceFormState = {
  fontId: string;
  accentColor: string | null;
};

function toAppearanceForm(profile: ProfileDto): AppearanceFormState {
  return {
    fontId: profile.fontId,
    accentColor: profile.accentColor,
  };
}

function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  return null;
}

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

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof GearSix;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
        <Icon className="h-5 w-5" weight="duotone" />
      </div>
      <div>
        <h3 className="font-display text-base font-bold text-clad-ink">{title}</h3>
        <p className="mt-0.5 text-sm text-clad-ink-muted">{description}</p>
      </div>
    </div>
  );
}

export function PageSettingsPanel({ profile, onPreviewChange }: PageSettingsPanelProps) {
  const updateProfile = useUpdateProfile();
  const [appearance, setAppearance] = useState<AppearanceFormState>(() =>
    toAppearanceForm(profile),
  );
  const [hexDraft, setHexDraft] = useState(profile.accentColor ?? "");
  const [appearanceError, setAppearanceError] = useState<string | null>(null);

  useEffect(() => {
    setAppearance(toAppearanceForm(profile));
    setHexDraft(profile.accentColor ?? "");
  }, [profile]);

  const preview = useMemo(
    () => ({
      fontId: appearance.fontId,
      accentColor: appearance.accentColor,
    }),
    [appearance],
  );

  useEffect(() => {
    onPreviewChange?.(preview);
  }, [preview, onPreviewChange]);

  const colorInputValue = appearance.accentColor ?? "#5B4FE8";
  const appearanceDirty =
    appearance.fontId !== profile.fontId ||
    appearance.accentColor !== profile.accentColor;

  function patchAppearance(patch: Partial<AppearanceFormState>) {
    setAppearanceError(null);
    setAppearance((current) => ({ ...current, ...patch }));
    if ("accentColor" in patch) {
      setHexDraft(patch.accentColor ?? "");
    }
  }

  function handleCollectEmailsChange(collectEmails: boolean) {
    updateProfile.mutate(
      { collectEmails },
      {
        onSuccess: () =>
          toast.success(
            collectEmails
              ? "Subscribe form enabled on your page"
              : "Subscribe form disabled",
          ),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not update subscriptions",
          ),
      },
    );
  }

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

  function commitHexDraft() {
    if (!hexDraft.trim()) {
      patchAppearance({ accentColor: null });
      return;
    }

    const normalized = normalizeHexColor(hexDraft);
    if (!normalized) {
      setHexDraft(appearance.accentColor ?? "");
      return;
    }

    setHexDraft(normalized);
    patchAppearance({ accentColor: normalized });
  }

  async function handleSaveAppearance() {
    setAppearanceError(null);

    const payload = {
      fontId: appearance.fontId,
      accentColor: appearance.accentColor,
    };

    const parsed = updateProfileSchema.safeParse(payload);
    if (!parsed.success) {
      setAppearanceError(parsed.error.issues[0]?.message ?? "Check appearance fields");
      return;
    }

    try {
      await updateProfile.mutateAsync(parsed.data);
      toast.success("Appearance settings saved");
    } catch {
      const message = "Could not save appearance settings";
      setAppearanceError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-clad-ink-muted">
        Customize typography, accent color, and branding for your public page.
      </p>

      <Card className="space-y-5 p-5 sm:p-6">
        <SectionHeader
          icon={PaintBrush}
          title="Appearance"
          description="Font and accent color apply across every skin on your live page."
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-clad-ink">Font</p>
          <FontSelect
            value={appearance.fontId}
            onChange={(fontId) => patchAppearance({ fontId })}
            disabled={updateProfile.isPending}
          />
        </div>

        <div className="space-y-3 border-t border-clad-border pt-5">
          <div>
            <p className="text-sm font-medium text-clad-ink">Accent color</p>
            <p className="mt-0.5 text-xs text-clad-ink-muted">
              Buttons, highlights, and accents in your skin. Leave empty to use each
              skin&apos;s built-in default.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={updateProfile.isPending}
              onClick={() => patchAppearance({ accentColor: null })}
              className={cn(
                "flex h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-all",
                "disabled:cursor-not-allowed disabled:opacity-60",
                appearance.accentColor === null
                  ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
                  : "border-clad-border bg-clad-surface-2 text-clad-ink-muted hover:border-clad-accent/30",
              )}
              aria-pressed={appearance.accentColor === null}
            >
              Skin default
            </button>
            {PROFILE_ACCENT_PRESETS.map((color) => {
              const selected =
                appearance.accentColor?.toUpperCase() === color.toUpperCase();
              return (
                <button
                  key={color}
                  type="button"
                  disabled={updateProfile.isPending}
                  onClick={() => patchAppearance({ accentColor: color })}
                  className={cn(
                    "h-9 w-9 cursor-pointer rounded-full border-2 transition-all",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                    selected
                      ? "border-clad-ink scale-110 shadow-[0_0_0_2px_var(--clad-surface),0_0_0_4px_var(--clad-accent)]"
                      : "border-transparent hover:scale-105",
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Accent color ${color}`}
                  aria-pressed={selected}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label className="relative shrink-0 cursor-pointer">
              <span
                className="block h-12 w-12 overflow-hidden rounded-clad-md border border-clad-border-strong shadow-inner"
                style={{ backgroundColor: colorInputValue }}
              />
              <input
                type="color"
                value={colorInputValue}
                disabled={updateProfile.isPending}
                onChange={(event) =>
                  patchAppearance({ accentColor: event.target.value.toUpperCase() })
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Pick custom accent color"
              />
            </label>
            <Input
              value={hexDraft}
              disabled={updateProfile.isPending}
              onChange={(event) => {
                setHexDraft(event.target.value);
              }}
              onBlur={commitHexDraft}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitHexDraft();
                }
              }}
              placeholder="#5B4FE8"
              className="font-mono uppercase"
              spellCheck={false}
              aria-label="Accent color hex code"
            />
          </div>
        </div>

        {appearanceError ? (
          <p className="text-sm text-clad-error">{appearanceError}</p>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-clad-border pt-4">
          <Button
            onClick={handleSaveAppearance}
            disabled={updateProfile.isPending || !appearanceDirty}
          >
            {updateProfile.isPending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : (
              "Save appearance"
            )}
          </Button>
        </div>
      </Card>

      <Card className="space-y-5 p-5 sm:p-6">
        <SectionHeader
          icon={EnvelopeSimple}
          title="Subscribers"
          description="Collect emails from visitors with a subscribe form."
        />

        <SettingRow
          label="Show subscribe form"
          description="Adds a floating Subscribe button to your public page. Emails show up in Audience."
          checked={profile.collectEmails}
          onCheckedChange={handleCollectEmailsChange}
          disabled={updateProfile.isPending}
        />
      </Card>

      <Card className="space-y-5 p-5 sm:p-6">
        <SectionHeader
          icon={GearSix}
          title="Branding"
          description="Control the Cladly footer on your live page."
        />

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
