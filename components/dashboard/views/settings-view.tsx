"use client";

import { CircleNotch, Copy, Globe, ShieldCheck, UserCircle } from "@phosphor-icons/react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProfileDto } from "@/lib/api/types";
import { useAuth } from "@/lib/hooks/use-auth";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";

type SettingsViewProps = {
  profile: ProfileDto;
};

export function SettingsView({ profile }: SettingsViewProps) {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const [copied, setCopied] = useState(false);

  const pageUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${profile.username}`;

  async function handleCopy() {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleTogglePublish() {
    const nextPublished = !profile.published;
    updateProfile.mutate(
      { published: nextPublished },
      {
        onSuccess: () =>
          toast.success(nextPublished ? "Page published" : "Page unpublished"),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Could not update page status",
          ),
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
        Settings
      </h1>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
            <UserCircle className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <CardTitle>Account</CardTitle>
            <CardDescription>Basic details tied to your Cladly login.</CardDescription>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink">Email</label>
            <Input value={user?.email ?? ""} readOnly />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink">Name</label>
            <Input value={user?.name ?? ""} readOnly />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clad-copper/15 text-clad-copper">
            <Globe className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <CardTitle>Publishing</CardTitle>
            <CardDescription>Control whether your page is public.</CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-clad-md border border-clad-border bg-clad-surface-2 p-4">
          <div>
            <p className="font-medium text-clad-ink">Page status</p>
            <p className="mt-1 font-mono text-sm text-clad-ink-muted">
              cladly.bio/{profile.username}
            </p>
          </div>
          {profile.published ? (
            <Badge variant="live" dot>
              Published
            </Badge>
          ) : (
            <Badge variant="draft">Draft</Badge>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={handleTogglePublish}
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : profile.published ? (
              "Unpublish"
            ) : (
              "Publish"
            )}
          </Button>
          <Button onClick={handleCopy}>
            <Copy className="h-4 w-4" weight="duotone" />
            {copied ? "Copied!" : "Copy link"}
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clad-success/15 text-clad-success">
            <ShieldCheck className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <CardTitle>Security</CardTitle>
            <CardDescription>Password and session controls.</CardDescription>
          </div>
        </div>

        <div className="space-y-3">
          <Button variant="secondary" className="w-full justify-start" disabled>
            Change password (coming soon)
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-clad-error"
            disabled
          >
            Delete account (coming soon)
          </Button>
        </div>
      </Card>
    </div>
  );
}
