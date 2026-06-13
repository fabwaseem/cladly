"use client";

import { Plus, Trash } from "@phosphor-icons/react";

import {
  PillSelect,
  TextAreaField,
  TextField,
} from "@/components/dashboard/blocks/editors/fields";
import { AppearanceField } from "@/components/dashboard/blocks/editors/appearance-field";
import {
  LinkEditor,
  linkToDraft,
  linkToInput,
  type LinkDraft,
} from "@/components/dashboard/blocks/editors/link-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  ButtonGroupBlockConfig,
  LinkBlockConfig,
  LinkGroupBlockConfig,
} from "@/lib/blocks/types";
import type { ActionBlockAppearance } from "@/lib/blocks/appearance";
import { linkConfigSchema } from "@/lib/validations/blocks";

type EditorProps<T> = {
  value: T;
  onChange: (next: T) => void;
};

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

/* ── Links group ── */

export type LinkGroupDraft = {
  title?: string;
  description?: string;
  appearance?: ActionBlockAppearance;
  items: LinkDraft[];
};

export function linkGroupToDraft(config?: LinkGroupBlockConfig): LinkGroupDraft {
  if (!config?.items.length) {
    return { title: "", description: "", items: [linkToDraft()] };
  }
  return {
    title: config.title ?? "",
    description: config.description ?? "",
    appearance: config.appearance,
    items: config.items.map((item) => linkToDraft(item)),
  };
}

export function linkGroupToInput(draft: LinkGroupDraft): unknown {
  const items: LinkBlockConfig[] = [];
  for (const item of draft.items) {
    const parsed = linkConfigSchema.safeParse(linkToInput(item));
    if (parsed.success) items.push(parsed.data);
  }
  return {
    title: draft.title?.trim() || undefined,
    description: draft.description?.trim() || undefined,
    ...(draft.appearance && draft.appearance !== "default"
      ? { appearance: draft.appearance }
      : {}),
    items,
  };
}

function LinkGroupItemEditor({
  value,
  index,
  onChange,
  onRemove,
}: {
  value: LinkDraft;
  index: number;
  onChange: (next: LinkDraft) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2.5 rounded-clad-md border border-clad-border bg-clad-surface-2/50 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-clad-ink-muted">
          Link {index + 1}
        </p>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove link ${index + 1}`}
          className="cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
        >
          <Trash className="h-4 w-4" weight="duotone" />
        </button>
      </div>
      <LinkEditor value={value} onChange={onChange} />
    </div>
  );
}

export function LinkGroupEditor({ value, onChange }: EditorProps<LinkGroupDraft>) {
  function updateItem(index: number, next: LinkDraft) {
    onChange({
      ...value,
      items: value.items.map((item, i) => (i === index ? next : item)),
    });
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Section title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="My links"
        maxLength={80}
      />
      <TextAreaField
        label="Description (optional)"
        value={value.description ?? ""}
        onChange={(description) => onChange({ ...value, description })}
        placeholder="Find me on these platforms"
        maxLength={200}
        rows={2}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />

      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <LinkGroupItemEditor
            key={index}
            value={item}
            index={index}
            onChange={(next) => updateItem(index, next)}
            onRemove={() =>
              onChange({
                ...value,
                items: value.items.filter((_, i) => i !== index),
              })
            }
          />
        ))}
      </div>

      <AddItemButton
        label="Add link"
        disabled={value.items.length >= 12}
        onClick={() =>
          onChange({ ...value, items: [...value.items, linkToDraft()] })
        }
      />
    </div>
  );
}

/* ── Buttons group ── */

export function ButtonGroupEditor({
  value,
  onChange,
}: EditorProps<ButtonGroupBlockConfig>) {
  function updateItem(index: number, patch: Partial<ButtonGroupBlockConfig["items"][number]>) {
    onChange({
      ...value,
      items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Section title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="Quick actions"
        maxLength={80}
      />
      <PillSelect
        label="Style"
        value={value.variant}
        options={[
          { value: "fill", label: "Fill" },
          { value: "outline", label: "Outline" },
          { value: "soft", label: "Soft" },
        ]}
        onChange={(variant) => onChange({ ...value, variant })}
      />
      <PillSelect
        label="Size"
        value={value.size}
        options={[
          { value: "md", label: "Regular" },
          { value: "lg", label: "Large" },
        ]}
        onChange={(size) => onChange({ ...value, size })}
      />
      <PillSelect
        label="Layout"
        value={value.layout}
        options={[
          { value: "stack", label: "Stacked" },
          { value: "grid", label: "Side by side" },
        ]}
        onChange={(layout) => onChange({ ...value, layout })}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />

      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <div
            key={index}
            className="space-y-2 rounded-clad-md border border-clad-border bg-clad-surface-2/50 p-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-clad-ink-muted">
                Button {index + 1}
              </p>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    items: value.items.filter((_, i) => i !== index),
                  })
                }
                aria-label={`Remove button ${index + 1}`}
                className="cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
              >
                <Trash className="h-4 w-4" weight="duotone" />
              </button>
            </div>
            <Input
              value={item.label}
              onChange={(event) => updateItem(index, { label: event.target.value })}
              placeholder="Label"
              maxLength={60}
            />
            <Input
              value={item.url}
              onChange={(event) => updateItem(index, { url: event.target.value })}
              placeholder="https://…"
            />
          </div>
        ))}
      </div>

      <AddItemButton
        label="Add button"
        disabled={value.items.length >= 8}
        onClick={() =>
          onChange({ ...value, items: [...value.items, { label: "", url: "" }] })
        }
      />
    </div>
  );
}
