import { NextResponse, type NextRequest } from "next/server";

import { requireApiSession } from "@/lib/api/auth-guard";
import { serializeProfile } from "@/lib/api/serialize-profile";
import { upgradeRequiredResponse } from "@/lib/billing/api-response";
import { requireFeature } from "@/lib/billing/access";
import { validateCustomSkinCreateForTier } from "@/lib/billing/validate-profile-update";
import { validateSkinCustomizationForTier } from "@/lib/billing/validate-skin-customization";
import { getProfileByIdForUser } from "@/lib/services/profile";
import {
  createCustomSkin,
  deleteCustomSkin,
  getCustomSkinById,
  listCustomSkinsForProfile,
  renameCustomSkin,
  updateCustomSkin,
} from "@/lib/services/skin-customization";
import {
  CreateCustomSkinSchema,
  RenameCustomSkinSchema,
  UpdateCustomSkinSchema,
} from "@/lib/skins/custom-skin-schema";
import { isValidSkinId } from "@/lib/skins/registry";
import { prisma } from "@/lib/prisma";
import { profileWithBlocksInclude } from "@/lib/services/profile";

export async function GET(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profileId = request.nextUrl.searchParams.get("profileId");
  const customizationId = request.nextUrl.searchParams.get("customizationId");

  if (!profileId) {
    return NextResponse.json({ error: "profileId is required" }, { status: 400 });
  }

  const profile = await getProfileByIdForUser(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  if (customizationId) {
    const customization = await getCustomSkinById(profileId, customizationId);
    if (!customization) {
      return NextResponse.json({ error: "Custom skin not found" }, { status: 404 });
    }
    return NextResponse.json({ customization });
  }

  const customSkins = await listCustomSkinsForProfile(profileId);
  return NextResponse.json({ customSkins });
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const body = await request.json();
  const parsed = CreateCustomSkinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { profileId, baseSkinId, name, customization, source } = parsed.data;

  if (!isValidSkinId(baseSkinId)) {
    return NextResponse.json({ error: "Unknown base skin" }, { status: 400 });
  }

  const profile = await getProfileByIdForUser(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const existingPresets = await listCustomSkinsForProfile(profileId);
  const denied = await validateCustomSkinCreateForTier(
    session.user.id,
    existingPresets.length,
    true,
  );
  if (denied) return upgradeRequiredResponse(denied);

  const customizationDenied = await validateSkinCustomizationForTier(
    session.user.id,
    customization,
  );
  if (customizationDenied) return upgradeRequiredResponse(customizationDenied);

  const { customization: saved, skinId } = await createCustomSkin(profileId, {
    baseSkinId,
    name,
    customization,
    source,
  });

  const updatedProfile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  return NextResponse.json({
    customization: saved,
    skinId,
    profile: updatedProfile
      ? await serializeProfile(updatedProfile)
      : undefined,
  });
}

export async function PUT(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const body = await request.json();
  const parsed = UpdateCustomSkinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { profileId, customizationId, name, customization, source } =
    parsed.data;

  const profile = await getProfileByIdForUser(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const denied = await requireFeature(session.user.id, "customSkinPreset");
  if (denied) return upgradeRequiredResponse(denied);

  if (customization) {
    const customizationDenied = await validateSkinCustomizationForTier(
      session.user.id,
      customization,
    );
    if (customizationDenied) return upgradeRequiredResponse(customizationDenied);
  }

  const saved = await updateCustomSkin(profileId, customizationId, {
    name,
    customization,
    source,
  });

  if (!saved) {
    return NextResponse.json({ error: "Custom skin not found" }, { status: 404 });
  }

  const updatedProfile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  return NextResponse.json({
    customization: saved,
    profile: updatedProfile
      ? await serializeProfile(updatedProfile)
      : undefined,
  });
}

export async function PATCH(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const body = await request.json();
  const parsed = RenameCustomSkinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { profileId, customizationId, name } = parsed.data;

  const profile = await getProfileByIdForUser(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const saved = await renameCustomSkin(profileId, customizationId, name);
  if (!saved) {
    return NextResponse.json({ error: "Custom skin not found" }, { status: 404 });
  }

  const updatedProfile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  return NextResponse.json({
    customization: saved,
    profile: updatedProfile
      ? await serializeProfile(updatedProfile)
      : undefined,
  });
}

export async function DELETE(request: NextRequest) {
  const { session, response } = await requireApiSession(request);
  if (!session) return response;

  const profileId = request.nextUrl.searchParams.get("profileId");
  const customizationId = request.nextUrl.searchParams.get("customizationId");

  if (!profileId || !customizationId) {
    return NextResponse.json(
      { error: "profileId and customizationId are required" },
      { status: 400 },
    );
  }

  const profile = await getProfileByIdForUser(profileId, session.user.id);
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const fallbackSkinId = await deleteCustomSkin(profileId, customizationId);
  if (!fallbackSkinId) {
    return NextResponse.json({ error: "Custom skin not found" }, { status: 404 });
  }

  const updatedProfile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  return NextResponse.json({
    success: true,
    fallbackSkinId,
    profile: updatedProfile
      ? await serializeProfile(updatedProfile)
      : undefined,
  });
}
