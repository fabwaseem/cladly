"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import { useSkinTokenPreview } from "@/lib/skins/hooks/use-skin-token-preview";
import { resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import { DEFAULT_SKIN_ID } from "@/lib/skins/registry";
import type { BioProfile } from "@/lib/skins/types";

const PreviewSkeleton = () => (
  <div className="min-h-full animate-pulse bg-clad-surface-2/60" />
);

const skinComponents: Record<string, ComponentType<{ profile: BioProfile }>> = {
  [DEFAULT_SKIN_ID]: dynamic(
    () => import("@/components/skins/base-skin").then((m) => ({ default: m.BaseSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.terminal": dynamic(
    () => import("@/components/skins/terminal-skin").then((m) => ({ default: m.TerminalSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.atelier": dynamic(
    () => import("@/components/skins/atelier-skin").then((m) => ({ default: m.AtelierSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.encore": dynamic(
    () => import("@/components/skins/encore-skin").then((m) => ({ default: m.EncoreSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.rounds": dynamic(
    () => import("@/components/skins/rounds-skin").then((m) => ({ default: m.RoundsSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.lens": dynamic(
    () => import("@/components/skins/lens-skin").then((m) => ({ default: m.LensSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.plate": dynamic(
    () => import("@/components/skins/plate-skin").then((m) => ({ default: m.PlateSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.brief": dynamic(
    () => import("@/components/skins/brief-skin").then((m) => ({ default: m.BriefSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.form": dynamic(
    () => import("@/components/skins/form-skin").then((m) => ({ default: m.FormSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.chalk": dynamic(
    () => import("@/components/skins/chalk-skin").then((m) => ({ default: m.ChalkSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.stage": dynamic(
    () => import("@/components/skins/stage-skin").then((m) => ({ default: m.StageSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.ledger": dynamic(
    () => import("@/components/skins/ledger-skin").then((m) => ({ default: m.LedgerSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.blueprint": dynamic(
    () => import("@/components/skins/blueprint-skin").then((m) => ({ default: m.BlueprintSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
  "skin.verse": dynamic(
    () => import("@/components/skins/verse-skin").then((m) => ({ default: m.VerseSkin })),
    { ssr: false, loading: PreviewSkeleton },
  ),
};

type PhonePreviewSkinProps = {
  skinId: string;
  baseSkinId: string;
  profile: BioProfile;
};

export function PhonePreviewSkin({
  skinId,
  baseSkinId,
  profile,
}: PhonePreviewSkinProps) {
  useSkinTokenPreview(true);
  const componentSkinId = resolveBaseSkinId(
    skinId,
    profile.skinCustomization,
    baseSkinId,
  );
  const Skin = skinComponents[componentSkinId] ?? skinComponents[DEFAULT_SKIN_ID];
  return <Skin profile={profile} />;
}
