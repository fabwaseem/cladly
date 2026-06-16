"use client";

import { CaretDown } from "@phosphor-icons/react";

import { TextField } from "@/components/dashboard/blocks/editors/fields";
import { AppearanceField } from "@/components/dashboard/blocks/editors/appearance-field";
import { PlatformIcon } from "@/components/icons/platform-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { LinkBlockConfig } from "@/lib/blocks/types";
import type { ActionBlockAppearance } from "@/lib/blocks/appearance";
import {
  getPlatform,
  isPresetPlatform,
  PLATFORMS,
  PRESET_PLATFORMS,
  type PlatformId,
} from "@/lib/links/platforms";
import { cn } from "@/lib/utils";

export type LinkDraft = {
  platform: PlatformId;
  username: string;
  title: string;
  url: string;
  appearance?: ActionBlockAppearance;
};

export function linkToDraft(config?: LinkBlockConfig): LinkDraft {
  if (!config) {
    return { platform: "instagram", username: "", title: "", url: "" };
  }

  if (isPresetPlatform(config.platform)) {
    const preset = getPlatform(config.platform);
    return {
      platform: preset.id,
      username: preset.parseUsername(config.url) ?? "",
      title: "",
      url: "",
      appearance: config.appearance,
    };
  }

  return {
    platform: "custom",
    username: "",
    title: config.title,
    url: config.url,
    appearance: config.appearance,
  };
}

export function linkToInput(draft: LinkDraft): unknown {
  const base =
    draft.platform === "custom"
      ? { platform: "custom", title: draft.title, url: draft.url }
      : { platform: draft.platform, username: draft.username };

  return draft.appearance && draft.appearance !== "default"
    ? { ...base, appearance: draft.appearance }
    : base;
}

function PlatformSelect({
  value,
  onChange,
}: {
  value: PlatformId;
  onChange: (platform: PlatformId) => void;
}) {
  const social = PRESET_PLATFORMS.filter((p) => p.category === "social");
  const professional = PRESET_PLATFORMS.filter(
    (p) => p.category === "professional",
  );
  const other = PLATFORMS.filter((p) => p.id === "custom");
  const selected = getPlatform(value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Platform"
        className={cn(
          "group flex h-12 w-full cursor-pointer items-center gap-2 rounded-clad-md border border-clad-border-strong bg-clad-surface px-3 text-sm text-clad-ink transition-colors outline-none hover:border-clad-accent/25 focus-visible:border-clad-accent focus-visible:ring-4 focus-visible:ring-clad-accent/15 data-[state=open]:border-clad-accent/30",
        )}
      >
        <PlatformIcon platform={value} className="h-4 w-4 shrink-0" />
        <span className="truncate font-medium">{selected.name}</span>
        <CaretDown
          className="ml-auto h-3.5 w-3.5 shrink-0 text-clad-ink-muted transition-transform group-data-[state=open]:rotate-180"
          weight="bold"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        matchTriggerWidth
        className="max-h-60 overflow-y-auto overscroll-y-contain scrollbar-none sm:max-h-72"
      >
        {[
          { label: "Social", items: social },
          { label: "Professional", items: professional },
          { label: "Other", items: other },
        ].map((group) => (
          <DropdownMenuGroup key={group.label}>
            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            {group.items.map((platform) => (
              <DropdownMenuItem
                key={platform.id}
                active={value === platform.id}
                onClick={() => onChange(platform.id)}
              >
                <PlatformIcon
                  platform={platform.id}
                  className="h-4 w-4 shrink-0"
                />
                {platform.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LinkEditor({
  value,
  onChange,
}: {
  value: LinkDraft;
  onChange: (next: LinkDraft) => void;
}) {
  const preset = getPlatform(value.platform);
  const isCustom = value.platform === "custom";

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-clad-ink">Platform</label>
        <PlatformSelect
          value={value.platform}
          onChange={(platform) => onChange({ ...value, platform })}
        />
      </div>

      {isCustom ? (
        <>
          <TextField
            label="Title"
            value={value.title}
            onChange={(title) => onChange({ ...value, title })}
            placeholder="Title (e.g. Portfolio)"
            maxLength={80}
          />
          <TextField
            label="URL"
            value={value.url}
            onChange={(url) => onChange({ ...value, url })}
            placeholder="https://yoursite.com"
          />
        </>
      ) : (
        <TextField
          label="Username"
          value={value.username}
          onChange={(username) => onChange({ ...value, username })}
          placeholder={preset.placeholder}
          hint={preset.usernameHint}
          maxLength={100}
        />
      )}
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />
    </div>
  );
}
