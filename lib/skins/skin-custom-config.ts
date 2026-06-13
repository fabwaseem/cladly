export type SkinCustomFieldType = "color" | "text";

export type SkinCustomFieldDef = {
  key: string;
  label: string;
  description?: string;
  type: SkinCustomFieldType;
  cssVar: string;
};

export const SKIN_CUSTOM_FIELDS: Record<string, SkinCustomFieldDef[]> = {
  "skin.base": [
    {
      key: "copper",
      label: "Copper accent",
      description: "Warm secondary accent used in gradients and highlights",
      type: "color",
      cssVar: "--clad-copper",
    },
  ],
  "skin.plate": [
    {
      key: "boardSurface",
      label: "Menu board",
      description: "Parchment card behind your links",
      type: "color",
      cssVar: "--skin-board-surface",
    },
  ],
  "skin.brief": [
    {
      key: "documentSurface",
      label: "Document paper",
      description: "Main letterhead background",
      type: "color",
      cssVar: "--skin-document-surface",
    },
  ],
  "skin.chalk": [
    {
      key: "frameBorder",
      label: "Frame border",
      description: "Wooden frame around the board",
      type: "color",
      cssVar: "--skin-frame-border",
    },
    {
      key: "frameSurface",
      label: "Board surface",
      description: "Inner chalkboard area",
      type: "color",
      cssVar: "--skin-frame-surface",
    },
  ],
  "skin.verse": [
    {
      key: "pageSurface",
      label: "Page paper",
      description: "Book page behind your content",
      type: "color",
      cssVar: "--skin-page-surface",
    },
  ],
};

export function getSkinCustomFieldsForSkin(skinId: string): SkinCustomFieldDef[] {
  return SKIN_CUSTOM_FIELDS[skinId] ?? [];
}

export function skinHasCustomFields(skinId: string): boolean {
  return getSkinCustomFieldsForSkin(skinId).length > 0;
}

export function deriveCopperMid(copper: string): string {
  return `color-mix(in srgb, ${copper} 82%, white)`;
}

export function deriveCopperGlow(copper: string): string {
  return `color-mix(in srgb, ${copper} 25%, transparent)`;
}

/** User-editable custom overrides only — strips unknown keys (e.g. AI noise). */
export function filterSkinCustomOverrides(
  baseSkinId: string,
  custom?: Record<string, string> | null,
): Record<string, string> | undefined {
  if (!custom) return undefined;

  const editableKeys = new Set(
    getSkinCustomFieldsForSkin(baseSkinId).map((field) => field.key),
  );
  const filtered: Record<string, string> = {};

  for (const [key, value] of Object.entries(custom)) {
    const trimmed = value?.trim();
    if (editableKeys.has(key) && trimmed) {
      filtered[key] = trimmed;
    }
  }

  return Object.keys(filtered).length > 0 ? filtered : undefined;
}

/**
 * Merge skin default custom tokens with user overrides.
 * Re-derives copper companions when copper is overridden without explicit mid/glow.
 */
export function resolveSkinCustomTokens(
  baseSkinId: string,
  defaults: Record<string, string> | undefined,
  userOverrides?: Record<string, string> | null,
): Record<string, string> {
  const result = { ...(defaults ?? {}) };
  const fields = getSkinCustomFieldsForSkin(baseSkinId);
  const editableKeys = new Set(fields.map((field) => field.key));

  if (userOverrides) {
    for (const [key, value] of Object.entries(userOverrides)) {
      const trimmed = value?.trim();
      if (!trimmed || !editableKeys.has(key)) continue;
      result[key] = trimmed;
    }
  }

  const userCopper = userOverrides?.copper?.trim();
  if (userCopper && editableKeys.has("copper")) {
    result.copper = userCopper;
    const copperMid = userOverrides?.copperMid?.trim();
    const copperGlow = userOverrides?.copperGlow?.trim();
    result.copperMid = copperMid ?? deriveCopperMid(userCopper);
    result.copperGlow = copperGlow ?? deriveCopperGlow(userCopper);
  }

  return result;
}

export function skinCustomCssVars(
  custom: Record<string, string> | undefined,
  skinId: string,
): Record<string, string> {
  if (!custom) return {};

  const fields = getSkinCustomFieldsForSkin(skinId);
  const vars: Record<string, string> = {};

  for (const field of fields) {
    const value = custom[field.key]?.trim();
    if (value) {
      vars[field.cssVar] = value;
      if (field.key === "copper") {
        vars["--clad-copper-mid"] =
          custom.copperMid?.trim() ?? deriveCopperMid(value);
        vars["--clad-copper-glow"] =
          custom.copperGlow?.trim() ?? deriveCopperGlow(value);
      }
    }
  }

  return vars;
}
