export type ActionBlockAppearance = "default" | "ghost" | "underline";

export const ACTION_BLOCK_APPEARANCE_OPTIONS = [
  { value: "default" as const, label: "Default", description: "Filled card or button" },
  { value: "ghost" as const, label: "Ghost", description: "Borderless, minimal" },
  { value: "underline" as const, label: "Underline", description: "Text-link row" },
];

export function blockAppearanceAttr(
  appearance?: ActionBlockAppearance,
): ActionBlockAppearance | undefined {
  return appearance && appearance !== "default" ? appearance : undefined;
}

const ACTION_APPEARANCE_BLOCK_TYPES = new Set([
  "link",
  "linkGroup",
  "product",
  "calendar",
  "download",
] as const);

export function blockActionAppearance(
  block: { type: string; config: unknown },
): ActionBlockAppearance | undefined {
  if (!ACTION_APPEARANCE_BLOCK_TYPES.has(block.type as never)) {
    return undefined;
  }
  return (block.config as { appearance?: ActionBlockAppearance }).appearance;
}
