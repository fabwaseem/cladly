"use client";

import { CaretDown, Check } from "@phosphor-icons/react";

import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import {
  getProfileFontMeta,
  PROFILE_FONTS_META,
  type ProfileFontCategory,
  type ProfileFontId,
} from "@/lib/fonts/profile-font-meta";
import { cn } from "@/lib/utils";

const FONT_CATEGORY_ORDER: ProfileFontCategory[] = [
  "Sans",
  "Display",
  "Serif",
  "Mono",
];

type FontSelectProps = {
  value: string;
  onChange: (fontId: ProfileFontId) => void;
  disabled?: boolean;
};

export function FontSelect({ value, onChange, disabled }: FontSelectProps) {
  const selected = getProfileFontMeta(value);

  const fontsByCategory = FONT_CATEGORY_ORDER.map((category) => ({
    category,
    fonts: PROFILE_FONTS_META.filter((font) => font.category === category),
  }));

  return (
    <Dropdown>
      <DropdownTrigger
        disabled={disabled}
        hasPopup="listbox"
        className={cn(
          "flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 text-left text-sm transition-colors",
          "focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
        aria-label="Choose font"
      >
        <span className="min-w-0">
          <span
            className="block truncate font-semibold text-clad-ink"
            style={{ fontFamily: selected.family }}
          >
            {selected.name}
          </span>
          <span
            className="mt-0.5 block truncate text-xs text-clad-ink-muted"
            style={{ fontFamily: selected.family }}
          >
            {selected.category} · The quick brown fox
          </span>
        </span>
        <CaretDown className="h-4 w-4 shrink-0 text-clad-ink-muted" weight="bold" aria-hidden />
      </DropdownTrigger>

      <DropdownContent
        align="start"
        matchTriggerWidth
        role="listbox"
        className="max-h-72 overflow-y-auto p-0"
      >
        {fontsByCategory.map(({ category, fonts }) => (
          <DropdownGroup key={category} label={category}>
            {fonts.map((font) => {
              const active = font.id === value;
              return (
                <DropdownItem
                  key={font.id}
                  role="option"
                  active={active}
                  onClick={() => onChange(font.id)}
                  className="items-start py-2.5"
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className="block truncate text-base font-semibold leading-tight"
                      style={{ fontFamily: font.family }}
                    >
                      {font.name}
                    </span>
                    <span
                      className="mt-0.5 block truncate text-xs opacity-80"
                      style={{ fontFamily: font.family }}
                    >
                      The quick brown fox jumps
                    </span>
                  </span>
                  {active ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-clad-accent" weight="bold" />
                  ) : null}
                </DropdownItem>
              );
            })}
          </DropdownGroup>
        ))}
      </DropdownContent>
    </Dropdown>
  );
}
