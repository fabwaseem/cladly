"use client";

import { CaretDown, Plus } from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePlanGate } from "@/components/dashboard/plan-provider";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import {
  createProfile,
  fetchProfiles,
  setActiveProfileId,
} from "@/lib/api/profile-client";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import { usePlan } from "@/lib/hooks/use-plan";
import { createAdditionalProfileSchema } from "@/lib/validations/profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type ProfileSwitcherProps = {
  activeProfile: ProfileDto;
};

export function ProfileSwitcher({ activeProfile }: ProfileSwitcherProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { limits, canUse } = usePlan();
  const { requireFeature } = usePlanGate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [creating, setCreating] = useState(false);

  const { data } = useQuery({
    queryKey: ["profiles"],
    queryFn: fetchProfiles,
  });

  const profiles = data?.profiles ?? [];
  const canAddPage =
    canUse("additionalPages") &&
    profiles.length < (limits?.maxPages ?? 1);

  async function switchProfile(profileId: string) {
    if (profileId === activeProfile.id) {
      setMenuOpen(false);
      return;
    }

    setActiveProfileId(profileId);
    setMenuOpen(false);
    await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    router.refresh();
  }

  async function handleCreatePage() {
    if (!requireFeature("additionalPages")) return;

    const parsed = createAdditionalProfileSchema.safeParse({
      username: username.trim().toLowerCase(),
      published: false,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid username");
      return;
    }

    setCreating(true);
    try {
      const { profile } = await createProfile(parsed.data);
      setActiveProfileId(profile.id);
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Page created");
      setOpen(false);
      setUsername("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create page");
    } finally {
      setCreating(false);
    }
  }

  if (profiles.length <= 1 && !canAddPage) {
    return null;
  }

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="flex items-center gap-2 rounded-full border border-clad-border bg-clad-surface px-3 py-1.5 text-sm font-medium text-clad-ink"
        >
          <span className="max-w-[140px] truncate">
            {activeProfile.displayName ?? activeProfile.username}
          </span>
          <CaretDown className="h-4 w-4 text-clad-ink-muted" weight="bold" />
        </button>

        {menuOpen ? (
          <div className="absolute right-0 z-20 mt-2 min-w-[220px] rounded-clad-md border border-clad-border bg-clad-surface p-1 shadow-[0_12px_40px_var(--clad-shadow-layer)]">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => void switchProfile(profile.id)}
                className={cn(
                  "flex w-full rounded-clad-sm px-3 py-2 text-left text-sm transition-colors hover:bg-clad-surface-2",
                  profile.id === activeProfile.id && "bg-clad-accent/10 font-semibold text-clad-accent",
                )}
              >
                @{profile.username}
              </button>
            ))}
            {canAddPage ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setOpen(true);
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-clad-sm px-3 py-2 text-left text-sm text-clad-accent hover:bg-clad-surface-2"
              >
                <Plus className="h-4 w-4" weight="bold" />
                Add page
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <Modal open={open} onOpenChange={setOpen}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>Create a new page</ModalTitle>
          </ModalHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink" htmlFor="new-page-username">
              Username
            </label>
            <Input
              id="new-page-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="yourname"
            />
          </div>
          <ModalFooter>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={creating} onClick={() => void handleCreatePage()}>
              Create page
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
