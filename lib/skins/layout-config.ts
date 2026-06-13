import type {
  AvatarShape,
  AvatarSize,
  BlockShape,
  BlockSpacing,
  ContentWidth,
  HeaderLayout,
  MotionLevel,
  SkinLayoutTokens,
} from "@/lib/skins/tokens";

export type LayoutOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

export const LAYOUT_FIELD_ORDER = [
  "blockShape",
  "blockSpacing",
  "avatarShape",
  "avatarSize",
  "headerLayout",
  "contentWidth",
  "motionLevel",
] as const satisfies readonly (keyof SkinLayoutTokens)[];

export const LAYOUT_FIELD_LABELS: Record<keyof SkinLayoutTokens, string> = {
  blockShape: "Block shape",
  blockSpacing: "Block spacing",
  avatarShape: "Avatar shape",
  avatarSize: "Avatar size",
  headerLayout: "Header layout",
  contentWidth: "Content width",
  motionLevel: "Motion",
};

export const LAYOUT_FIELD_GROUPS: {
  title: string;
  fields: (keyof SkinLayoutTokens)[];
}[] = [
  {
    title: "Blocks & links",
    fields: ["blockShape", "blockSpacing"],
  },
  {
    title: "Profile header",
    fields: ["avatarShape", "avatarSize", "headerLayout"],
  },
  {
    title: "Page",
    fields: ["contentWidth", "motionLevel"],
  },
];

export const BLOCK_SHAPE_OPTIONS: LayoutOption<BlockShape>[] = [
  { value: "pill", label: "Pill", description: "Fully rounded caps" },
  { value: "rounded", label: "Rounded", description: "Soft corners" },
  { value: "square", label: "Square", description: "Sharp edges" },
  { value: "ghost", label: "Ghost", description: "Borderless, minimal" },
  { value: "underline", label: "Underline", description: "Text-link rows" },
];

export const BLOCK_SPACING_OPTIONS: LayoutOption<BlockSpacing>[] = [
  { value: "compact", label: "Compact", description: "Tighter stack" },
  { value: "normal", label: "Normal", description: "Balanced rhythm" },
  { value: "relaxed", label: "Relaxed", description: "Airy spacing" },
];

export const AVATAR_SHAPE_OPTIONS: LayoutOption<AvatarShape>[] = [
  { value: "circle", label: "Circle" },
  { value: "rounded", label: "Rounded" },
  { value: "square", label: "Square" },
];

export const AVATAR_SIZE_OPTIONS: LayoutOption<AvatarSize>[] = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

export const HEADER_LAYOUT_OPTIONS: LayoutOption<HeaderLayout>[] = [
  { value: "centered", label: "Centered" },
  { value: "left", label: "Left aligned" },
  { value: "split", label: "Split" },
];

export const CONTENT_WIDTH_OPTIONS: LayoutOption<ContentWidth>[] = [
  { value: "sm", label: "Narrow", description: "480px" },
  { value: "md", label: "Standard", description: "512px" },
  { value: "lg", label: "Wide", description: "600px" },
];

export const MOTION_LEVEL_OPTIONS: LayoutOption<MotionLevel>[] = [
  { value: "none", label: "None", description: "Static, no motion" },
  { value: "subtle", label: "Subtle", description: "Light transitions" },
  { value: "expressive", label: "Expressive", description: "Bold hover motion" },
];

export const LAYOUT_OPTIONS_BY_FIELD = {
  blockShape: BLOCK_SHAPE_OPTIONS,
  blockSpacing: BLOCK_SPACING_OPTIONS,
  avatarShape: AVATAR_SHAPE_OPTIONS,
  avatarSize: AVATAR_SIZE_OPTIONS,
  headerLayout: HEADER_LAYOUT_OPTIONS,
  contentWidth: CONTENT_WIDTH_OPTIONS,
  motionLevel: MOTION_LEVEL_OPTIONS,
} as const;

export function layoutDataAttributes(
  layout: SkinLayoutTokens,
): Record<string, string> {
  return {
    "data-block-shape": layout.blockShape,
    "data-block-spacing": layout.blockSpacing,
    "data-avatar-shape": layout.avatarShape,
    "data-avatar-size": layout.avatarSize,
    "data-header-layout": layout.headerLayout,
    "data-content-width": layout.contentWidth,
    "data-motion-level": layout.motionLevel,
  };
}
