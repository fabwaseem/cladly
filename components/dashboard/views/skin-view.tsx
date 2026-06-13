"use client";

import { CheckCircle, CircleNotch, GearSix, Sparkle, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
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
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { customizeTabHref } from "@/lib/dashboard/mylink-tabs";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { usePlan } from "@/lib/hooks/use-plan";
import { canEditToken } from "@/lib/skins/access";
import { toCustomSkinId } from "@/lib/skins/custom-skin-id";
import { SKINS, getSkinMeta } from "@/lib/skins/registry";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type SkinViewProps = {
  profile: ProfileDto;
};

function AiGenerateSkinCta() {
  const { tier, aiEnabled, isPending: tierLoading } = usePlan();
  const { openUpgrade } = usePlanGate();
  const canUseAi = aiEnabled && canEditToken(tier, "aiGeneration");

  if (!aiEnabled) return null;

  return (
    <Card className="overflow-hidden p-0 ring-1 ring-clad-accent/25">
      <div
        className={cn(
          "flex flex-col gap-4 bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-amber-400/15 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6",
          !canUseAi && !tierLoading && "opacity-95",
        )}
      >
        <div className="flex min-w-0 items-start gap-4 sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-clad-accent/15 text-clad-accent">
            <Sparkle className="h-6 w-6" weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-clad-ink sm:text-xl">
                Generate with AI
              </h3>
              <Badge variant="pro" className="text-[10px]">
                Pro
              </Badge>
            </div>
            <p className="mt-1 max-w-xl text-sm text-clad-ink-muted">
              {canUseAi
                ? "Describe your vibe — colors, fonts, layout, and background generated in seconds."
                : "Upgrade to Pro to generate full looks from a short description."}
            </p>
          </div>
        </div>

        {tierLoading ? (
          <Button size="sm" disabled className="w-full shrink-0 sm:w-auto">
            <CircleNotch className="h-4 w-4 animate-spin" />
            Loading…
          </Button>
        ) : canUseAi ? (
          <Button size="sm" className="w-full shrink-0 sm:w-auto" asChild>
            <Link href={customizeTabHref("ai")} scroll={false} replace>
              <Sparkle className="h-4 w-4" weight="fill" />
              Generate with AI
            </Link>
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => openUpgrade({ feature: "aiSkin" })}
          >
            Upgrade to Pro
          </Button>
        )}
      </div>
    </Card>
  );
}

function CustomSkinCard({
  profile,
  custom,
  isActive,
}: {
  profile: ProfileDto;
  custom: ProfileDto["customSkins"][number];
  isActive: boolean;
}) {
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const skinId = toCustomSkinId(custom.id);
  const baseMeta = getSkinMeta(custom.baseSkinId);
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
            disabled={isActive || updateProfile.isPending}
            onClick={() => {
              if (isActive) return;
              updateProfile.mutate(
                { skinId },
                {
                  onSuccess: () => toast.success(`${custom.name} applied`),
                  onError: (err) =>
                    toast.error(
                      err instanceof Error ? err.message : "Could not update skin",
                    ),
                },
              );
            }}
          >
            {updateProfile.isPending ? (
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
            disabled={updateProfile.isPending}
            onClick={openRenameModal}
            aria-label={`Rename ${custom.name}`}
          >
            <GearSix className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-9 w-9 shrink-0"
            disabled={updateProfile.isPending}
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

  function handleSelectBuiltin(skinId: string) {
    if (skinId === profile.skinId) return;
    if (!canUseSkin(skinId)) {
      openUpgrade({ feature: "allSkins" });
      return;
    }
    const skin = SKINS.find((item) => item.id === skinId);
    updateProfile.mutate(
      { skinId },
      {
        onSuccess: () => toast.success(`${skin?.name ?? "Skin"} applied`),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update skin"),
      },
    );
  }

  return (
    <div className="space-y-8">
      <AiGenerateSkinCta />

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
                      locked ||
                      updateProfile.isPending
                    }
                    onClick={() => handleSelectBuiltin(skin.id)}
                  >
                    {updateProfile.isPending ? (
                      <CircleNotch className="h-4 w-4 animate-spin" />
                    ) : isActiveBuiltin ? (
                      "Current skin"
                    ) : skin.comingSoon ? (
                      "Coming soon"
                    ) : locked ? (
                      "Pro"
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
