"use client";

import { ShieldCheck, UserCircle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProfileDto } from "@/lib/api/types";
import { useAuth } from "@/lib/hooks/use-auth";

type SettingsViewProps = {
  profile: ProfileDto;
};

export function SettingsView({ profile }: SettingsViewProps) {
  const { user } = useAuth();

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
