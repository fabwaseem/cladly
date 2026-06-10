"use client";

import { CircleNotch, Eye, LinkSimple, TrendUp } from "@phosphor-icons/react";
import { useState } from "react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProfileDto } from "@/lib/api/types";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { getSkinMeta } from "@/lib/skins/registry";
import { updateProfileSchema } from "@/lib/validations/profile";

type PageViewProps = {
  profile: ProfileDto;
};

export function PageView({ profile }: PageViewProps) {
  const updateProfile = useUpdateProfile();

  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [username, setUsername] = useState(profile.username);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const totalClicks = profile.links.reduce((sum, link) => sum + link.clicks, 0);
  const ctr =
    profile.views > 0 ? `${((totalClicks / profile.views) * 100).toFixed(1)}%` : "—";

  const isDirty =
    displayName !== (profile.displayName ?? "") ||
    bio !== (profile.bio ?? "") ||
    username !== profile.username;

  async function handleSave() {
    setError(null);
    setSaved(false);

    const parsed = updateProfileSchema.safeParse({
      displayName,
      bio,
      username,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }

    try {
      await updateProfile.mutateAsync(parsed.data);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes");
    }
  }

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
              {profile.views.toLocaleString()}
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
              {totalClicks.toLocaleString()}
            </p>
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
              <TrendUp className="h-4 w-4" weight="duotone" />
            </div>
            <p className="font-mono text-xs uppercase tracking-widest text-clad-ink-muted">
              CTR
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-clad-ink">{ctr}</p>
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
            <Badge variant="neutral">{getSkinMeta(profile.skinId).name}</Badge>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Display name</label>
              <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Bio</label>
              <textarea
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                maxLength={180}
                placeholder="A short line about what you do."
                className="flex min-h-24 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink">Public URL</label>
              <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface focus-within:border-clad-accent">
                <span className="flex items-center border-r border-clad-border bg-clad-surface-2 px-4 font-mono text-sm text-clad-ink-muted">
                  cladly.bio/
                </span>
                <Input
                  value={username}
                  onChange={(event) =>
                    setUsername(event.target.value.toLowerCase().trim())
                  }
                  className="border-0 font-mono focus-visible:ring-0"
                />
              </div>
            </div>
          </div>

          {error ? <p className="mt-4 text-sm text-clad-error">{error}</p> : null}
          {saved && !isDirty ? (
            <p className="mt-4 text-sm text-clad-success">Changes saved.</p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              onClick={handleSave}
              disabled={!isDirty || updateProfile.isPending}
            >
              {updateProfile.isPending ? (
                <CircleNotch className="h-4 w-4 animate-spin" />
              ) : (
                "Save changes"
              )}
            </Button>
            <Button variant="secondary" asChild>
              <a href={`/${profile.username}`} target="_blank" rel="noopener noreferrer">
                Preview page
              </a>
            </Button>
          </div>
        </Card>
      </div>

      <div className="xl:sticky xl:top-24 xl:self-start">
        <Card className="overflow-hidden p-5 clad-hero-glow">
          <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-widest text-clad-ink-muted">
            Live preview
          </p>
          <PhonePreview profile={profile} />
          <p className="mt-4 text-center text-xs text-clad-ink-muted">
            Updates as you edit links and skin.
          </p>
        </Card>
      </div>
    </div>
  );
}
