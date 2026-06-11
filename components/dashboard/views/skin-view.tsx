"use client";

import { CheckCircle, CircleNotch } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProfileDto } from "@/lib/api/types";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { SKINS } from "@/lib/skins/registry";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type SkinViewProps = {
  profile: ProfileDto;
};

export function SkinPicker({ profile }: SkinViewProps) {
  const updateProfile = useUpdateProfile();

  function handleSelect(skinId: string) {
    if (skinId === profile.skinId) return;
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
    <div className="grid gap-4 sm:grid-cols-2">
      {SKINS.map((skin) => {
        const isActive = skin.id === profile.skinId;

        return (
          <Card
            key={skin.id}
            className={cn(
              "flex flex-col overflow-hidden p-0 transition-all",
              isActive && "ring-2 ring-clad-accent/35",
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
                {isActive ? (
                  <CheckCircle
                    className="h-6 w-6 shrink-0 text-clad-accent"
                    weight="duotone"
                  />
                ) : null}
              </div>
              <Button
                variant={isActive || skin.comingSoon ? "secondary" : "primary"}
                size="sm"
                className="mt-4 w-full"
                disabled={isActive || skin.comingSoon || updateProfile.isPending}
                onClick={() => handleSelect(skin.id)}
              >
                {updateProfile.isPending ? (
                  <CircleNotch className="h-4 w-4 animate-spin" />
                ) : isActive ? (
                  "Current skin"
                ) : skin.comingSoon ? (
                  "Coming soon"
                ) : (
                  `Wear ${skin.name}`
                )}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export function SkinView({ profile }: SkinViewProps) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
          Skin
        </h1>
        <p className="mt-2 max-w-xl text-sm text-clad-ink-muted">
          Each skin is a full server-rendered experience for your public page.
          Profession skins are coming soon.
        </p>
      </div>

      <SkinPicker profile={profile} />
    </div>
  );
}
