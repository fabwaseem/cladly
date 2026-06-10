import { Eye, LinkSimple, TrendUp } from "@phosphor-icons/react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { mockProfile, mockStats } from "@/lib/dashboard/mock-data";

export function PageView() {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
              <Eye className="h-4 w-4" weight="duotone" />
            </div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
              Views
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-clad-ink">
              {mockStats.views.toLocaleString()}
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
              <LinkSimple className="h-4 w-4" weight="duotone" />
            </div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
              Clicks
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-clad-ink">
              {mockStats.clicks}
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
              <TrendUp className="h-4 w-4" weight="duotone" />
            </div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
              CTR
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-clad-ink">
              {mockStats.ctr}
            </p>
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                How visitors see you at the top of your page.
              </CardDescription>
            </div>
            <Badge variant="neutral">{mockProfile.skinName}</Badge>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Display name</label>
              <Input defaultValue={mockProfile.displayName} readOnly />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Bio</label>
              <textarea
                readOnly
                defaultValue={mockProfile.bio}
                className="flex min-h-24 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Public URL</label>
              <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface">
                <span className="border-r border-clad-border bg-clad-surface-2 px-4 py-3 font-mono text-sm text-clad-ink-muted">
                  cladly.bio/
                </span>
                <Input
                  defaultValue={mockProfile.username}
                  readOnly
                  className="border-0 focus-visible:ring-0"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button>Save changes</Button>
            <Button variant="secondary">Preview page</Button>
          </div>
        </Card>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <Card className="overflow-hidden p-5 clad-hero-glow">
          <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-widest text-clad-ink-muted">
            Live preview
          </p>
          <PhonePreview />
          <p className="mt-4 text-center text-xs text-clad-ink-muted">
            Updates as you edit links and skin.
          </p>
        </Card>
      </div>
    </div>
  );
}
