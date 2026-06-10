import { DotsSixVertical, Plus, ToggleRight } from "@phosphor-icons/react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mockLinks } from "@/lib/dashboard/mock-data";
import { cn } from "@/lib/utils";

export function LinksView() {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-copper">
              Link slots
            </p>
            <p className="mt-1 text-sm text-clad-ink-muted">
              Drag to reorder · toggle to hide without deleting.
            </p>
          </div>
          <Button size="sm">
            <Plus className="h-4 w-4" weight="bold" />
            Add link
          </Button>
        </div>

        <div className="space-y-3">
          {mockLinks.map((link) => (
            <Card
              key={link.id}
              className={cn(
                "flex items-center gap-4 p-4 transition-opacity",
                !link.enabled && "opacity-55",
              )}
            >
              <button
                type="button"
                className="cursor-grab text-clad-ink-muted"
                aria-label={`Reorder ${link.title}`}
              >
                <DotsSixVertical className="h-5 w-5" weight="bold" />
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-clad-ink">{link.title}</p>
                  {!link.enabled ? <Badge variant="draft">Hidden</Badge> : null}
                </div>
                <p className="mt-0.5 truncate font-mono text-xs text-clad-ink-muted">
                  {link.url}
                </p>
              </div>

              <div className="hidden text-right sm:block">
                <p className="font-mono text-[11px] uppercase tracking-widest text-clad-ink-muted">
                  Clicks
                </p>
                <p className="font-display text-lg font-bold text-clad-ink">
                  {link.clicks}
                </p>
              </div>

              <button
                type="button"
                className={cn(
                  "text-clad-ink-muted transition-colors",
                  link.enabled && "text-clad-accent",
                )}
                aria-label={`Toggle ${link.title}`}
              >
                <ToggleRight className="h-6 w-6" weight="duotone" />
              </button>
            </Card>
          ))}
        </div>
      </div>

      <div className="hidden xl:block">
        <Card className="p-4 clad-hero-glow">
          <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-widest text-clad-ink-muted">
            Link order preview
          </p>
          <PhonePreview compact />
        </Card>
      </div>
    </div>
  );
}
