import type {
  SkinColorTokens,
  SkinLayoutTokens,
} from "@/lib/skins/tokens";

export const EDITABLE_COLOR_KEYS = [
  "surface",
  "surfaceAlt",
  "overlay",
  "ink",
  "inkMuted",
  "inkSubtle",
  "accent",
  "accentFg",
  "accentMuted",
  "border",
  "borderFocus",
  "grid",
  "shadow",
  "glow",
] as const satisfies readonly (keyof SkinColorTokens)[];

export const COLOR_GROUPS: {
  id: string;
  label: string;
  keys: readonly (typeof EDITABLE_COLOR_KEYS)[number][];
}[] = [
  {
    id: "surfaces",
    label: "Surfaces",
    keys: ["surface", "surfaceAlt", "overlay"],
  },
  {
    id: "text",
    label: "Text",
    keys: ["ink", "inkMuted", "inkSubtle"],
  },
  {
    id: "accent",
    label: "Accent",
    keys: ["accent", "accentFg", "accentMuted"],
  },
  {
    id: "effects",
    label: "Borders & effects",
    keys: ["border", "borderFocus", "grid", "shadow", "glow"],
  },
];

export const COLOR_LABELS: Record<keyof SkinColorTokens, string> = {
  canvas: "Canvas",
  surface: "Surface",
  surfaceAlt: "Surface alt",
  overlay: "Overlay",
  ink: "Text",
  inkMuted: "Text muted",
  inkSubtle: "Text subtle",
  accent: "Accent",
  accentFg: "Accent text",
  accentMuted: "Accent muted",
  border: "Border",
  borderFocus: "Border focus",
  grid: "Grid",
  shadow: "Shadow",
  glow: "Glow",
};

export type SkinCustomizerConfig = {
  skinId: string;
  editableBackground: boolean;
};

export const SKIN_CUSTOMIZER_CONFIGS: Record<string, SkinCustomizerConfig> = {
  "skin.base": {
    skinId: "skin.base",
    editableBackground: true,
  },
  "skin.terminal": {
    skinId: "skin.terminal",
    editableBackground: false,
  },
  "skin.encore": {
    skinId: "skin.encore",
    editableBackground: true,
  },
  "skin.rounds": {
    skinId: "skin.rounds",
    editableBackground: true,
  },
};

const DEFAULT_CUSTOMIZER: SkinCustomizerConfig = {
  skinId: "skin.base",
  editableBackground: true,
};

export function getSkinCustomizerConfig(skinId: string): SkinCustomizerConfig {
  return SKIN_CUSTOMIZER_CONFIGS[skinId] ?? {
    ...DEFAULT_CUSTOMIZER,
    skinId,
  };
}

export type { SkinLayoutTokens };
