import { Globe, ShieldCheck, UserCircle } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { mockProfile } from "@/lib/dashboard/mock-data";

export function SettingsView() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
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
            <Input defaultValue="alex@studio.com" readOnly />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink">Display name</label>
            <Input defaultValue={mockProfile.displayName} readOnly />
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
            <p className="mt-1 text-sm text-clad-ink-muted">{mockProfile.url}</p>
          </div>
          <Badge variant="live" dot>
            Published
          </Badge>
        </div>

        <div className="mt-4 flex gap-3">
          <Button variant="secondary">Unpublish</Button>
          <Button>Copy link</Button>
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
          <Button variant="secondary" className="w-full justify-start">
            Change password
          </Button>
          <Button variant="ghost" className="w-full justify-start text-clad-error">
            Delete account
          </Button>
        </div>
      </Card>
    </div>
  );
}
