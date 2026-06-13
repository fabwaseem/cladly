import type {
  AvatarShape,
  AvatarSize,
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

export const LAYOUT_BOOLEAN_FIELDS = [] as const satisfies readonly (keyof SkinLayoutTokens)[];

export type LayoutBooleanField = (typeof LAYOUT_BOOLEAN_FIELDS)[number];

export const LAYOUT_ROUNDNESS_FIELD = "blockRoundness" as const;
export const LAYOUT_SPACING_FIELD = "blockSpacing" as const;

export const LAYOUT_FIELD_ORDER = [
  "blockRoundness",
  "blockSpacing",
  "blocksPanel",
  "avatarShape",
  "avatarSize",
  "headerLayout",
  "contentWidth",
  "motionLevel",
] as const satisfies readonly (keyof SkinLayoutTokens)[];

export const LAYOUT_FIELD_LABELS: Record<keyof SkinLayoutTokens, string> = {
  blockRoundness: "Block roundness",
  blockSpacing: "Block spacing",
  blocksPanel: "Blocks panel",
  blocksPanelRoundness: "Panel roundness",
  blocksPanelPadding: "Panel padding",
  avatarShape: "Avatar shape",
  avatarSize: "Avatar size",
  headerLayout: "Header layout",
  contentWidth: "Content width",
  motionLevel: "Motion",
};

export const LAYOUT_BOOLEAN_DESCRIPTIONS = {
  blocksPanel: "Wrap all blocks in a shared card container",
} as const;

export const LAYOUT_FIELD_GROUPS: {
  title: string;
  fields: (keyof SkinLayoutTokens)[];
}[] = [
  {
    title: "Blocks & links",
    fields: ["blockRoundness", "blockSpacing", "blocksPanel"],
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

/** Skins whose header uses `.skin-profile-avatar` (avatar shape/size tokens apply). */
export const SKINS_WITH_PROFILE_AVATAR = new Set([
  "skin.base",
  "skin.encore",
]);

/** Skins whose header uses `.skin-profile-header` (header layout tokens apply). */
export const SKINS_WITH_PROFILE_HEADER = SKINS_WITH_PROFILE_AVATAR;

export function skinHasProfileAvatar(skinId: string): boolean {
  return SKINS_WITH_PROFILE_AVATAR.has(skinId);
}

export function skinHasProfileHeaderLayout(skinId: string): boolean {
  return SKINS_WITH_PROFILE_HEADER.has(skinId);
}

function isLayoutFieldVisibleForSkin(
  field: keyof SkinLayoutTokens,
  skinId: string,
): boolean {
  if (field === "avatarShape" || field === "avatarSize") {
    return skinHasProfileAvatar(skinId);
  }
  if (field === "headerLayout") {
    return skinHasProfileHeaderLayout(skinId);
  }
  return true;
}

export function getLayoutFieldGroupsForSkin(skinId: string) {
  return LAYOUT_FIELD_GROUPS.map((group) => ({
    ...group,
    fields: group.fields.filter((field) =>
      isLayoutFieldVisibleForSkin(field, skinId),
    ),
  })).filter((group) => group.fields.length > 0);
}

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
  avatarShape: AVATAR_SHAPE_OPTIONS,
  avatarSize: AVATAR_SIZE_OPTIONS,
  headerLayout: HEADER_LAYOUT_OPTIONS,
  contentWidth: CONTENT_WIDTH_OPTIONS,
  motionLevel: MOTION_LEVEL_OPTIONS,
} as const;

export function isLayoutBooleanField(
  field: keyof SkinLayoutTokens,
): field is LayoutBooleanField {
  return (LAYOUT_BOOLEAN_FIELDS as readonly string[]).includes(field);
}

export function isLayoutRoundnessField(
  field: keyof SkinLayoutTokens,
): field is typeof LAYOUT_ROUNDNESS_FIELD {
  return field === LAYOUT_ROUNDNESS_FIELD;
}

export function isLayoutSpacingField(
  field: keyof SkinLayoutTokens,
): field is typeof LAYOUT_SPACING_FIELD {
  return field === LAYOUT_SPACING_FIELD;
}

export type LayoutOptionField = keyof typeof LAYOUT_OPTIONS_BY_FIELD;

export function isLayoutOptionField(
  field: keyof SkinLayoutTokens,
): field is LayoutOptionField {
  return field in LAYOUT_OPTIONS_BY_FIELD;
}

export function layoutDataAttributes(
  layout: SkinLayoutTokens,
): Record<string, string> {
  return {
    "data-block-roundness": String(layout.blockRoundness),
    "data-block-spacing": String(layout.blockSpacing),
    "data-blocks-panel": layout.blocksPanel ? "true" : "false",
    "data-blocks-panel-roundness": String(layout.blocksPanelRoundness),
    "data-blocks-panel-padding": String(layout.blocksPanelPadding),
    "data-avatar-shape": layout.avatarShape,
    "data-avatar-size": layout.avatarSize,
    "data-header-layout": layout.headerLayout,
    "data-content-width": layout.contentWidth,
    "data-motion-level": layout.motionLevel,
  };
}
