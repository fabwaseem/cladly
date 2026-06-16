"use client";

import { CaretDown, Plus, Trash } from "@phosphor-icons/react";

import {
  PillSelect,
  TextAreaField,
  TextField,
} from "@/components/dashboard/blocks/editors/fields";
import { BlockImageField, type DeferredBlockImageProps } from "@/components/uploads/block-image-field";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type {
  FaqBlockConfig,
  GalleryBlockConfig,
  SocialBlockConfig,
} from "@/lib/blocks/types";
import {
  getPlatform,
  isPresetPlatform,
  PRESET_PLATFORMS,
  type PlatformId,
} from "@/lib/links/platforms";

type EditorProps<T> = {
  value: T;
  onChange: (next: T) => void;
};

function ItemShell({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5 rounded-clad-md border border-clad-border bg-clad-surface-2/50 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-clad-ink-muted">
          {title}
        </p>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title}`}
          className="cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
        >
          <Trash className="h-4 w-4" weight="duotone" />
        </button>
      </div>
      {children}
    </div>
  );
}

function AddItemButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button variant="secondary" size="sm" onClick={onClick} disabled={disabled}>
      <Plus className="h-4 w-4" weight="bold" />
      {label}
    </Button>
  );
}

/* ── Gallery / portfolio ── */

export function GalleryEditor({
  value,
  onChange,
  getImageUpload,
  disabled,
  onItemsChange,
}: EditorProps<GalleryBlockConfig> & {
  getImageUpload: (index: number) => DeferredBlockImageProps;
  disabled?: boolean;
  onItemsChange?: () => void;
}) {
  function updateItems(items: GalleryBlockConfig["items"]) {
    onItemsChange?.();
    onChange({ ...value, items });
  }

  function updateItem(index: number, patch: Partial<GalleryBlockConfig["items"][number]>) {
    onChange({
      ...value,
      items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="My work"
        maxLength={80}
      />
      <PillSelect
        label="Columns"
        value={value.columns}
        options={[
          { value: 2, label: "2 columns" },
          { value: 3, label: "3 columns" },
        ]}
        onChange={(columns) => onChange({ ...value, columns })}
      />

      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <ItemShell
            key={index}
            title={`Image ${index + 1}`}
            onRemove={() =>
              updateItems(value.items.filter((_, i) => i !== index))
            }
          >
            <BlockImageField
              label="Image"
              value={item.imageUrl}
              upload={{
                ...getImageUpload(index),
                disabled: disabled || getImageUpload(index).disabled,
              }}
              aspectClassName="aspect-square"
            />
            <Input
              value={item.title ?? ""}
              onChange={(event) => updateItem(index, { title: event.target.value })}
              placeholder="Title (optional)"
              maxLength={80}
            />
            <Input
              value={item.linkUrl ?? ""}
              onChange={(event) => updateItem(index, { linkUrl: event.target.value })}
              placeholder="Link URL (optional)"
            />
          </ItemShell>
        ))}
      </div>

      <AddItemButton
        label="Add image"
        disabled={value.items.length >= 12}
        onClick={() =>
          updateItems([...value.items, { imageUrl: "", title: "", linkUrl: "" }])
        }
      />
    </div>
  );
}

/* ── Social icons ── */

export type SocialDraft = {
  items: { platform: PlatformId; username: string }[];
};

export function socialToDraft(config?: SocialBlockConfig): SocialDraft {
  if (!config) return { items: [{ platform: "instagram", username: "" }] };

  return {
    items: config.items.map((item) => {
      const platform = isPresetPlatform(item.platform)
        ? (item.platform as PlatformId)
        : "instagram";
      return {
        platform,
        username: getPlatform(platform).parseUsername(item.url) ?? "",
      };
    }),
  };
}

function SocialPlatformSelect({
  value,
  onChange,
}: {
  value: PlatformId;
  onChange: (platform: PlatformId) => void;
}) {
  const selected = getPlatform(value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Platform"
        className="group flex h-12 w-36 shrink-0 cursor-pointer items-center gap-2 rounded-clad-md border border-clad-border-strong bg-clad-surface px-3 text-sm text-clad-ink transition-colors outline-none hover:border-clad-accent/25 focus-visible:border-clad-accent focus-visible:ring-4 focus-visible:ring-clad-accent/15 data-[state=open]:border-clad-accent/30"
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
        className="max-h-64 w-52 overflow-y-auto overscroll-y-contain scrollbar-none"
      >
        <DropdownMenuGroup>
          {PRESET_PLATFORMS.map((platform) => (
            <DropdownMenuItem
              key={platform.id}
              active={value === platform.id}
              onClick={() => onChange(platform.id)}
            >
              <PlatformIcon platform={platform.id} className="h-4 w-4 shrink-0" />
              {platform.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SocialEditor({ value, onChange }: EditorProps<SocialDraft>) {
  function updateItem(index: number, patch: Partial<SocialDraft["items"][number]>) {
    onChange({
      items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <SocialPlatformSelect
              value={item.platform}
              onChange={(platform) => updateItem(index, { platform })}
            />
            <Input
              value={item.username}
              onChange={(event) => updateItem(index, { username: event.target.value })}
              placeholder={getPlatform(item.platform).placeholder}
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={() =>
                onChange({ items: value.items.filter((_, i) => i !== index) })
              }
              aria-label="Remove profile"
              className="shrink-0 cursor-pointer rounded-full p-1.5 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
            >
              <Trash className="h-4 w-4" weight="duotone" />
            </button>
          </div>
        ))}
      </div>

      <AddItemButton
        label="Add profile"
        disabled={value.items.length >= 12}
        onClick={() =>
          onChange({
            items: [...value.items, { platform: "instagram", username: "" }],
          })
        }
      />
    </div>
  );
}

/* ── FAQ ── */

export function FaqEditor({ value, onChange }: EditorProps<FaqBlockConfig>) {
  function updateItem(index: number, patch: Partial<FaqBlockConfig["items"][number]>) {
    onChange({
      ...value,
      items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="FAQ"
        maxLength={80}
      />

      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <ItemShell
            key={index}
            title={`Question ${index + 1}`}
            onRemove={() =>
              onChange({ ...value, items: value.items.filter((_, i) => i !== index) })
            }
          >
            <Input
              value={item.question}
              onChange={(event) => updateItem(index, { question: event.target.value })}
              placeholder="Question"
              maxLength={160}
            />
            <TextAreaField
              label=""
              value={item.answer}
              onChange={(answer) => updateItem(index, { answer })}
              placeholder="Answer"
              maxLength={1000}
              rows={2}
            />
          </ItemShell>
        ))}
      </div>

      <AddItemButton
        label="Add question"
        disabled={value.items.length >= 10}
        onClick={() =>
          onChange({ ...value, items: [...value.items, { question: "", answer: "" }] })
        }
      />
    </div>
  );
}
