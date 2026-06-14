"use client";

import {
  CircleNotch,
  Copy,
  GearSix,
  Globe,
  PaintBrush,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { usePlan } from "@/lib/hooks/use-plan";
import type { ProfileDto } from "@/lib/api/types";
import { mylinkTabHref } from "@/lib/dashboard/mylink-tabs";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { siteConfig } from "@/lib/seo/site";
import { toast } from "@/lib/toast";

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

export function PageSettingsPanel({ profile }: PageSettingsPanelProps) {
  const updateProfile = useUpdateProfile();
  const { canUse, aiEnabled } = usePlan();
  const { requireFeature } = usePlanGate();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/${profile.username}`
        : `${siteConfig.url}/${profile.username}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleTogglePublish() {
    const nextPublished = !profile.published;
    updateProfile.mutate(
      { published: nextPublished },
      {
        onSuccess: () =>
          toast.success(nextPublished ? "Page published" : "Page unpublished"),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not update page status",
          ),
      },
    );
  }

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
        Publish your page and manage branding on your live link.
      </p>

      <Card className="space-y-5 p-5 sm:p-6">
        <SectionHeader
          icon={Globe}
          title="Publishing"
          description="Control whether your page is public."
        />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-clad-md border border-clad-border bg-clad-surface-2 p-4">
          <div>
            <p className="font-medium text-clad-ink">Page status</p>
            <p className="mt-1 font-mono text-sm text-clad-ink-muted">
              cladly.bio/{profile.username}
            </p>
          </div>
          {profile.published ? (
            <Badge variant="live" dot>
              Published
            </Badge>
          ) : (
            <Badge variant="draft">Draft</Badge>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={handleTogglePublish}
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : profile.published ? (
              "Unpublish"
            ) : (
              "Publish"
            )}
          </Button>
          <Button onClick={handleCopy}>
            <Copy className="h-4 w-4" weight="duotone" />
            {copied ? "Copied!" : "Copy link"}
          </Button>
        </div>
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
