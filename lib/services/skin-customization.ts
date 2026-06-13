import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  isCustomSkinId,
  parseCustomSkinId,
  toCustomSkinId,
} from "@/lib/skins/custom-skin-id";
import { resolveTokens } from "@/lib/skins/resolve-tokens";
import { getSkinTokens } from "@/lib/skins/definitions";
import type { SkinCustomizationDto, UserSkinCustomization } from "@/lib/skins/tokens";

type SkinCustomizationRecord = {
  id: string;
  baseSkinId: string;
  name: string;
  colors: Prisma.JsonValue;
  typography: Prisma.JsonValue;
  layout: Prisma.JsonValue;
  background: Prisma.JsonValue;
  custom: Prisma.JsonValue;
  source: string;
  previewAccent: string | null;
};

function toCustomizationDto(
  record: SkinCustomizationRecord | null | undefined,
): SkinCustomizationDto | null {
  if (!record) return null;

  return {
    id: record.id,
    baseSkinId: record.baseSkinId,
    name: record.name,
    source: record.source as SkinCustomizationDto["source"],
    previewAccent: record.previewAccent,
    colors: (record.colors as UserSkinCustomization["colors"]) ?? undefined,
    typography:
      (record.typography as UserSkinCustomization["typography"]) ?? undefined,
    layout: (record.layout as UserSkinCustomization["layout"]) ?? undefined,
    background:
      (record.background as UserSkinCustomization["background"]) ?? undefined,
    custom: (record.custom as UserSkinCustomization["custom"]) ?? undefined,
  };
}

function previewAccentFromTokens(
  baseSkinId: string,
  tokens: UserSkinCustomization,
): string {
  const resolved = resolveTokens(getSkinTokens(baseSkinId), tokens);
  return resolved.colors.accent;
}

export async function listCustomSkinsForProfile(
  profileId: string,
): Promise<SkinCustomizationDto[]> {
  const records = await prisma.skinCustomization.findMany({
    where: { profileId },
    orderBy: { updatedAt: "desc" },
  });

  return records
    .map((record) => toCustomizationDto(record))
    .filter((record): record is SkinCustomizationDto => record !== null);
}

export async function getCustomSkinById(
  profileId: string,
  customizationId: string,
): Promise<SkinCustomizationDto | null> {
  const record = await prisma.skinCustomization.findFirst({
    where: { id: customizationId, profileId },
  });

  return toCustomizationDto(record);
}

export async function getActiveSkinCustomization(
  profileId: string,
  skinId: string,
): Promise<SkinCustomizationDto | null> {
  if (!isCustomSkinId(skinId)) return null;

  const customizationId = parseCustomSkinId(skinId);
  if (!customizationId) return null;

  return getCustomSkinById(profileId, customizationId);
}

export async function isOwnedCustomSkinId(
  profileId: string,
  skinId: string,
): Promise<boolean> {
  if (!isCustomSkinId(skinId)) return false;
  const customizationId = parseCustomSkinId(skinId);
  if (!customizationId) return false;

  const record = await prisma.skinCustomization.findFirst({
    where: { id: customizationId, profileId },
    select: { id: true },
  });

  return Boolean(record);
}

export async function nextCustomSkinName(profileId: string): Promise<string> {
  const count = await prisma.skinCustomization.count({ where: { profileId } });
  return `custom-${count + 1}`;
}

export async function createCustomSkin(
  profileId: string,
  input: {
    baseSkinId: string;
    name?: string;
    customization: UserSkinCustomization;
    source?: string;
  },
) {
  const previewAccent = previewAccentFromTokens(
    input.baseSkinId,
    input.customization,
  );

  const name =
    input.name?.trim() || (await nextCustomSkinName(profileId));

  const record = await prisma.skinCustomization.create({
    data: {
      profileId,
      baseSkinId: input.baseSkinId,
      name,
      colors: input.customization.colors ?? undefined,
      typography: input.customization.typography ?? undefined,
      layout: input.customization.layout ?? undefined,
      background: input.customization.background ?? undefined,
      custom: input.customization.custom ?? undefined,
      source: input.source ?? "user",
      previewAccent,
    },
  });

  const skinId = toCustomSkinId(record.id);

  await prisma.profile.update({
    where: { id: profileId },
    data: { skinId },
  });

  return {
    customization: toCustomizationDto(record)!,
    skinId,
  };
}

export async function updateCustomSkin(
  profileId: string,
  customizationId: string,
  input: {
    name?: string;
    customization?: UserSkinCustomization;
    source?: string;
  },
) {
  const existing = await prisma.skinCustomization.findFirst({
    where: { id: customizationId, profileId },
  });

  if (!existing) return null;

  const previewAccent = input.customization
    ? previewAccentFromTokens(existing.baseSkinId, input.customization)
    : existing.previewAccent;

  const record = await prisma.skinCustomization.update({
    where: { id: customizationId },
    data: {
      ...(input.name ? { name: input.name.trim() } : {}),
      ...(input.customization
        ? {
            colors: input.customization.colors ?? undefined,
            typography: input.customization.typography ?? undefined,
            layout: input.customization.layout ?? undefined,
            background: input.customization.background ?? undefined,
            custom: input.customization.custom ?? undefined,
          }
        : {}),
      source: input.source ?? existing.source,
      previewAccent,
    },
  });

  return toCustomizationDto(record);
}

export async function renameCustomSkin(
  profileId: string,
  customizationId: string,
  name: string,
) {
  const existing = await prisma.skinCustomization.findFirst({
    where: { id: customizationId, profileId },
  });

  if (!existing) return null;

  const record = await prisma.skinCustomization.update({
    where: { id: customizationId },
    data: { name: name.trim() },
  });

  return toCustomizationDto(record);
}

export async function deleteCustomSkin(
  profileId: string,
  customizationId: string,
) {
  const existing = await prisma.skinCustomization.findFirst({
    where: { id: customizationId, profileId },
  });

  if (!existing) return null;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { skinId: true },
  });

  await prisma.skinCustomization.delete({ where: { id: customizationId } });

  if (profile && profile.skinId === toCustomSkinId(customizationId)) {
    await prisma.profile.update({
      where: { id: profileId },
      data: { skinId: existing.baseSkinId },
    });
  }

  return existing.baseSkinId;
}
