"use client";

import { CheckCircle, CircleNotch } from "@phosphor-icons/react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProfileDto } from "@/lib/api/types";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { SKINS } from "@/lib/skins/registry";
import { cn } from "@/lib/utils";

type SkinViewProps = {
  profile: ProfileDto;
};

export function SkinView({ profile }: SkinViewProps) {
  const updateProfile = useUpdateProfile();

  function handleSelect(skinId: string) {
    if (skinId === profile.skinId) return;
    updateProfile.mutate({ skinId });
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            Skins
          </p>
          <p className="mt-1 max-w-xl text-sm text-clad-ink-muted">
            Each skin is a full server-rendered experience for your public page.
            Profession skins are coming soon.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {SKINS.map((skin) => {
            const isActive = skin.id === profile.skinId;

            return (
              <Card
                key={skin.id}
                className={cn(
                  "overflow-hidden p-0 transition-all",
                  isActive && "ring-2 ring-clad-accent/35",
                )}
              >
                <div className={cn("h-24 bg-gradient-to-br p-5", skin.previewAccent)}>
                  <Badge variant="neutral" className="text-[10px]">
                    {skin.profession}
                  </Badge>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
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
                    variant={isActive ? "secondary" : "primary"}
                    size="sm"
                    className="mt-4 w-full"
                    disabled={isActive || updateProfile.isPending}
                    onClick={() => handleSelect(skin.id)}
                  >
                    {updateProfile.isPending ? (
                      <CircleNotch className="h-4 w-4 animate-spin" />
                    ) : isActive ? (
                      "Current skin"
                    ) : (
                      `Wear ${skin.name}`
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}

          <Card className="flex min-h-[230px] flex-col items-center justify-center border-dashed p-5 text-center">
            <p className="font-display text-lg font-bold text-clad-ink">
              More skins coming
            </p>
            <p className="mt-2 max-w-[220px] text-sm text-clad-ink-muted">
              Atelier, Terminal, Encore, and Rounds are on the way.
            </p>
          </Card>
        </div>
      </div>

      <div className="xl:sticky xl:top-24 xl:self-start">
        <Card className="p-4 clad-hero-glow">
          <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
            Skin preview
          </p>
          <PhonePreview profile={profile} compact />
        </Card>
      </div>
    </div>
  );
}
