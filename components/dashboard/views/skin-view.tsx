import { CheckCircle } from "@phosphor-icons/react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mockProfile, mockSkins } from "@/lib/dashboard/mock-data";
import { cn } from "@/lib/utils";

export function SkinView() {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
            Profession skins
          </p>
          <p className="mt-1 max-w-xl text-sm text-clad-ink-muted">
            Each skin is a full experience for how your role presents online — not
            just a color swap.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {mockSkins.map((skin) => {
            const isActive = skin.id === mockProfile.skinId;

            return (
              <Card
                key={skin.id}
                className={cn(
                  "overflow-hidden p-0 transition-all",
                  isActive && "ring-2 ring-clad-accent/35",
                )}
              >
                <div className={cn("h-24 bg-gradient-to-br p-5", skin.accent)}>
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
                  >
                    {isActive ? "Current skin" : `Wear ${skin.name}`}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <Card className="p-4 clad-hero-glow">
          <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
            Skin preview
          </p>
          <PhonePreview compact />
        </Card>
      </div>
    </div>
  );
}
