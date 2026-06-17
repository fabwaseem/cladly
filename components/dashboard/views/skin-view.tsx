"use client";

import { CheckCircle, CircleNotch, GearSix, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { AiGenerateCta } from "@/components/dashboard/ai-generate-cta";
import { AiSkinGenerateModal } from "@/components/dashboard/skin-customizer/ai-skin-generate-modal";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY, useUpdateProfile } from "@/lib/hooks/use-profile";
import { usePlan } from "@/lib/hooks/use-plan";
import { toCustomSkinId } from "@/lib/skins/custom-skin-id";
import { SKINS, getSkinMeta } from "@/lib/skins/registry";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type SkinViewProps = {
  profile: ProfileDto;
};

function CustomSkinCard({
  profile,
  custom,
  isActive,
  applyingSkinId,
  onWear,
}: {
  profile: ProfileDto;
  custom: ProfileDto["customSkins"][number];
  isActive: boolean;
  applyingSkinId: string | null;
  onWear: (skinId: string, name: string) => void;
}) {
  const queryClient = useQueryClient();
  const skinId = toCustomSkinId(custom.id);
  const baseMeta = getSkinMeta(custom.baseSkinId);
  const isApplying = applyingSkinId === skinId;
  const isApplyingAnother = applyingSkinId !== null && !isApplying;
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameName, setRenameName] = useState(custom.name);
  const [renaming, setRenaming] = useState(false);

  function openRenameModal() {
    setRenameName(custom.name);
    setRenameOpen(true);
  }

  async function handleRename() {
    const trimmed = renameName.trim();
    if (!trimmed) {
      toast.error("Name is required");
      return;
    }
    if (trimmed === custom.name) {
      setRenameOpen(false);
      return;
    }

    setRenaming(true);
    try {
      const response = await fetch("/api/skins/customize", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          customizationId: custom.id,
          name: trimmed,
        }),
      });
      if (!response.ok) throw new Error("Rename failed");

      const data = (await response.json()) as { profile?: ProfileDto };
      if (data.profile) {
        queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
      } else {
        await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      }

      toast.success("Skin renamed");
      setRenameOpen(false);
    } catch {
      toast.error("Could not rename custom skin");
    } finally {
      setRenaming(false);
    }
  }

  async function handleDelete() {
    try {
      const response = await fetch(
        `/api/skins/customize?profileId=${profile.id}&customizationId=${custom.id}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("Delete failed");

      const data = (await response.json()) as { profile?: ProfileDto };
      if (data.profile) {
        queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
      } else {
        await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      }

      toast.success("Custom skin deleted");
    } catch {
      toast.error("Could not delete custom skin");
    }
  }

  return (
    <Card
      className={cn(
        "flex flex-col overflow-hidden p-0 transition-all",
        isActive && "ring-2 ring-clad-accent/35",
      )}
    >
      <div
        className="flex h-24 items-start justify-between p-5"
        style={{
          background: `linear-gradient(135deg, ${custom.previewAccent ?? "#5B4FE8"}33, ${custom.previewAccent ?? "#5B4FE8"}11)`,
        }}
      >
        <Badge variant="neutral" className="text-[10px]">
          Custom · {baseMeta.name}
        </Badge>
        {isActive ? (
          <CheckCircle className="h-6 w-6 shrink-0 text-clad-accent" weight="duotone" />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-1 items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-clad-ink">
              {custom.name}
            </h3>
            <p className="mt-1 text-sm text-clad-ink-muted">
              Your personalized {baseMeta.name} look
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            variant={isActive ? "secondary" : "primary"}
            size="sm"
            className="flex-1"
            disabled={isActive || isApplyingAnother || isApplying}
            onClick={() => {
              if (isActive || isApplyingAnother || isApplying) return;
              onWear(skinId, custom.name);
            }}
          >
            {isApplying ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : isActive ? (
              "Current skin"
            ) : (
              "Wear this"
            )}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 shrink-0"
            disabled={isApplyingAnother || isApplying}
            onClick={openRenameModal}
            aria-label={`Rename ${custom.name}`}
          >
            <GearSix className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 shrink-0"
            disabled={isApplyingAnother || isApplying}
            onClick={() => void handleDelete()}
            aria-label={`Delete ${custom.name}`}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Modal open={renameOpen} onOpenChange={setRenameOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Rename custom skin</ModalTitle>
          </ModalHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink" htmlFor={`rename-${custom.id}`}>
              Skin name
            </label>
            <Input
              id={`rename-${custom.id}`}
              value={renameName}
              onChange={(event) => setRenameName(event.target.value)}
              placeholder="e.g. Midnight Terminal"
              maxLength={60}
              onKeyDown={(event) => {
                if (event.key === "Enter") void handleRename();
              }}
            />
          </div>
          <ModalFooter>
            <Button variant="ghost" size="sm" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => void handleRename()} disabled={renaming}>
              {renaming ? <CircleNotch className="h-4 w-4 animate-spin" /> : "Save"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Card>
  );
}

export function SkinPicker({ profile }: SkinViewProps) {
  const updateProfile = useUpdateProfile();
  const { canUseSkin } = usePlan();
  const { openUpgrade } = usePlanGate();
  const [applyingSkinId, setApplyingSkinId] = useState<string | null>(null);
  const [aiSkinOpen, setAiSkinOpen] = useState(false);

  function wearSkin(skinId: string, successMessage: string) {
    if (skinId === profile.skinId || applyingSkinId) return;

    setApplyingSkinId(skinId);
    updateProfile.mutate(
      { skinId },
      {
        onSuccess: () => toast.success(successMessage),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update skin"),
        onSettled: () => setApplyingSkinId(null),
      },
    );
  }

  function handleSelectBuiltin(skinId: string) {
    if (skinId === profile.skinId) return;
    if (!canUseSkin(skinId)) {
      openUpgrade({ feature: "allSkins" });
      return;
    }
    const skin = SKINS.find((item) => item.id === skinId);
    wearSkin(skinId, `${skin?.name ?? "Skin"} applied`);
  }

  return (
    <div className="space-y-8">
      <AiGenerateCta
        feature="aiSkin"
        description="Describe your vibe — colors, fonts, layout, and background generated in seconds."
        onGenerate={() => setAiSkinOpen(true)}
      />

      <AiSkinGenerateModal
        profile={profile}
        open={aiSkinOpen}
        onOpenChange={setAiSkinOpen}
      />

      {profile.customSkins.length > 0 ? (
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-clad-ink">
              Your custom skins
            </h3>
            <p className="text-sm text-clad-ink-muted">
              Saved looks from the Customize tab.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.customSkins.map((custom) => (
              <CustomSkinCard
                key={custom.id}
                profile={profile}
                custom={custom}
                isActive={profile.skinId === toCustomSkinId(custom.id)}
                applyingSkinId={applyingSkinId}
                onWear={(skinId, name) => wearSkin(skinId, `${name} applied`)}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-clad-ink">
            Built-in skins
          </h3>
          <p className="text-sm text-clad-ink-muted">
            Start from a template, then customize in the Customize tab.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {SKINS.map((skin) => {
            const isActiveBuiltin = profile.skinId === skin.id;
            const locked = !canUseSkin(skin.id) && !isActiveBuiltin;
            const isApplying = applyingSkinId === skin.id;
            const isApplyingAnother = applyingSkinId !== null && !isApplying;

            return (
              <Card
                key={skin.id}
                className={cn(
                  "flex flex-col overflow-hidden p-0 transition-all",
                  isActiveBuiltin && "ring-2 ring-clad-accent/35",
                  skin.comingSoon && "opacity-80",
                )}
              >
                <div
                  className={cn(
                    "flex h-24 items-start justify-between bg-gradient-to-br p-5",
                    skin.previewAccent,
                  )}
                >
                  <Badge variant="neutral" className="text-[10px]">
                    {skin.profession}
                  </Badge>
                  {skin.comingSoon ? (
                    <Badge variant="pro" className="text-[10px]">
                      Soon
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-1 items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-clad-ink">
                        {skin.name}
                      </h3>
                      <p className="mt-1 text-sm text-clad-ink-muted">{skin.tagline}</p>
                    </div>
                    {isActiveBuiltin ? (
                      <CheckCircle
                        className="h-6 w-6 shrink-0 text-clad-accent"
                        weight="duotone"
                      />
                    ) : null}
                  </div>
                  <Button
                    variant={isActiveBuiltin || skin.comingSoon ? "secondary" : "primary"}
                    size="sm"
                    className="mt-4 w-full"
                    disabled={
                      isActiveBuiltin ||
                      skin.comingSoon ||
                      isApplyingAnother ||
                      isApplying
                    }
                    onClick={() => handleSelectBuiltin(skin.id)}
                  >
                    {isApplying ? (
                      <CircleNotch className="h-4 w-4 animate-spin" />
                    ) : isActiveBuiltin ? (
                      "Current skin"
                    ) : skin.comingSoon ? (
                      "Coming soon"
                    ) : locked ? (
                      `Unlock ${skin.name}`
                    ) : (
                      `Wear ${skin.name}`
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
