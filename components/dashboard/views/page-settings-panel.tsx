"use client";

import { CircleNotch, Copy, GearSix, Globe, Prohibit } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import type { BlockingPublishedProfile, ProfileDto } from "@/lib/api/types";
import { usePlan } from "@/lib/hooks/use-plan";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { PROFILE_ADMIN_DISABLED_MESSAGE } from "@/lib/services/profile-moderation";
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

function profileLabel(profile: { displayName: string | null; username: string }) {
  return profile.displayName?.trim() || profile.username;
}

export function PageSettingsPanel({ profile }: PageSettingsPanelProps) {
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfile();
  const { canUse } = usePlan();
  const { requireFeature } = usePlanGate();
  const [copied, setCopied] = useState(false);
  const [swapTarget, setSwapTarget] = useState<BlockingPublishedProfile | null>(
    null,
  );

  useEffect(() => {
    setSwapTarget(null);
  }, [profile.id, profile.published]);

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

  async function onPublishSuccess(message: string) {
    setSwapTarget(null);
    await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    toast.success(message);
  }

  function handleSwapPublish() {
    if (profile.adminDisabled) {
      toast.error(PROFILE_ADMIN_DISABLED_MESSAGE);
      return;
    }

    updateProfile.mutate(
      { published: true, replacePublished: true },
      {
        onSuccess: () => onPublishSuccess("Page published"),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not publish page",
          ),
      },
    );
  }

  function handleTogglePublish() {
    if (!profile.published && profile.adminDisabled) {
      toast.error(PROFILE_ADMIN_DISABLED_MESSAGE);
      return;
    }

    if (!profile.published && swapTarget) {
      handleSwapPublish();
      return;
    }

    const nextPublished = !profile.published;
    updateProfile.mutate(
      { published: nextPublished },
      {
        onSuccess: () =>
          onPublishSuccess(nextPublished ? "Page published" : "Page unpublished"),
        onError: (err) => {
          const apiErr = err as Error & {
            code?: string;
            blockingProfiles?: BlockingPublishedProfile[];
          };

          if (apiErr.code === "page_admin_disabled") {
            toast.error(apiErr.message || PROFILE_ADMIN_DISABLED_MESSAGE);
            return;
          }

          if (
            !profile.published &&
            apiErr.code === "publish_limit" &&
            apiErr.blockingProfiles &&
            apiErr.blockingProfiles.length > 0
          ) {
            setSwapTarget(apiErr.blockingProfiles[0] ?? null);
            return;
          }

          toast.error(
            err instanceof Error ? err.message : "Could not update page status",
          );
        },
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

  const publishBlocked = profile.adminDisabled && !profile.published;

  const publishButtonLabel = updateProfile.isPending
    ? null
    : profile.adminDisabled
      ? "Disabled by Cladly"
      : profile.published
        ? "Unpublish"
        : swapTarget
          ? `Unpublish ${profileLabel(swapTarget)} and publish`
          : "Publish";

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
          {profile.adminDisabled ? (
            <Badge variant="draft">Disabled</Badge>
          ) : profile.published ? (
            <Badge variant="live" dot>
              Published
            </Badge>
          ) : (
            <Badge variant="draft">Draft</Badge>
          )}
        </div>

        {profile.adminDisabled ? (
          <div className="flex gap-3 rounded-clad-md border border-clad-error/20 bg-clad-error/5 p-4">
            <Prohibit className="mt-0.5 size-5 shrink-0 text-clad-error" weight="fill" />
            <div>
              <p className="text-sm font-medium text-clad-ink">
                This page was disabled by Cladly
              </p>
              <p className="mt-1 text-sm text-clad-ink-muted">
                {PROFILE_ADMIN_DISABLED_MESSAGE}
              </p>
            </div>
          </div>
        ) : null}

        {swapTarget ? (
          <p className="text-sm text-clad-ink-muted">
            <span className="font-medium text-clad-ink">
              {profileLabel(swapTarget)}
            </span>{" "}
            is already live. Unpublish it to make this page public.
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={handleTogglePublish}
            disabled={updateProfile.isPending || publishBlocked}
          >
            {updateProfile.isPending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : (
              publishButtonLabel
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
