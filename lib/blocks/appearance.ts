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
