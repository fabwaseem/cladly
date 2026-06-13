"use client";

import { Briefcase, User } from "@phosphor-icons/react";

import {
  PROFILE_TYPE_DESCRIPTIONS,
  PROFILE_TYPE_LABELS,
  type ProfileType,
} from "@/lib/profile/types";
import { cn } from "@/lib/utils";

type ProfileTypeFieldProps = {
  value: ProfileType;
  onChange: (value: ProfileType) => void;
  disabled?: boolean;
};

const TYPE_ICONS = {
  personal: User,
  business: Briefcase,
} as const;

export function ProfileTypeField({
  value,
  onChange,
  disabled,
}: ProfileTypeFieldProps) {
  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-clad-ink">Page type</span>
      <div className="grid grid-cols-2 gap-3">
        {(["personal", "business"] as const).map((type) => {
          const Icon = TYPE_ICONS[type];
          const selected = value === type;

          return (
            <button
              key={type}
              type="button"
              disabled={disabled}
              onClick={() => onChange(type)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-clad-md border p-4 text-left transition-colors",
                selected
                  ? "border-clad-accent bg-clad-accent/5 ring-2 ring-clad-accent/20"
                  : "border-clad-border bg-clad-surface hover:border-clad-border-strong hover:bg-clad-surface-2",
                disabled && "pointer-events-none opacity-60",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  selected ? "text-clad-accent" : "text-clad-ink-muted",
                )}
                weight={selected ? "fill" : "regular"}
              />
              <span className="text-sm font-semibold text-clad-ink">
                {PROFILE_TYPE_LABELS[type]}
              </span>
              <span className="text-xs leading-relaxed text-clad-ink-muted">
                {PROFILE_TYPE_DESCRIPTIONS[type]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
