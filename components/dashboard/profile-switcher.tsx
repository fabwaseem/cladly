"use client";

import { CaretDown, Plus } from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProfileTypeField } from "@/components/dashboard/profile-type-field";
import { PublishStatusBadge } from "@/components/dashboard/publish-status-badge";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import {
  checkUsername,
  createProfile,
  fetchProfiles,
  setActiveProfileId,
} from "@/lib/api/profile-client";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import { usePlan } from "@/lib/hooks/use-plan";
import { PROFILE_TYPE_LABELS, type ProfileType } from "@/lib/profile/types";
import { createProfileSchema } from "@/lib/validations/profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type ProfileSwitcherProps = {
  activeProfile: ProfileDto;
};

export function ProfileSwitcher({ activeProfile }: ProfileSwitcherProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { limits, canUse, billingEnabled } = usePlan();
  const { openUpgrade } = usePlanGate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [profileType, setProfileType] = useState<ProfileType>("personal");
  const [creating, setCreating] = useState(false);

  const { data } = useQuery({
    queryKey: ["profiles"],
    queryFn: fetchProfiles,
  });

  const profiles = data?.profiles ?? [];
  const maxTotalPages = limits?.maxTotalPages ?? 1;
  const atPageLimit = profiles.length >= maxTotalPages;
  const canCreatePage = !atPageLimit;
  const showAddPage =
    canCreatePage || (billingEnabled && !canUse("additionalPages"));

  function handleAddPageClick() {
    setMenuOpen(false);
    if (atPageLimit && billingEnabled && !canUse("additionalPages")) {
      openUpgrade({ feature: "additionalPages" });
      return;
    }
    if (!canCreatePage) {
      toast.error(`You can only have ${maxTotalPages} pages on your account.`);
      return;
    }
    setCreateOpen(true);
  }

  function resetForm() {
    setDisplayName("");
    setUsername("");
    setProfileType("personal");
  }

  async function switchProfile(profileId: string) {
    if (profileId === activeProfile.id) return;

    setActiveProfileId(profileId);
    await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    router.refresh();
  }

  async function handleCreatePage() {
    if (!canCreatePage) {
      if (billingEnabled && !canUse("additionalPages")) {
        openUpgrade({ feature: "additionalPages" });
        return;
      }
      toast.error(`You can only have ${maxTotalPages} pages on your account.`);
      return;
    }

    const parsed = createProfileSchema.safeParse({
      username: username.trim().toLowerCase(),
      displayName: displayName.trim(),
      profileType,
      published: false,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }

    setCreating(true);
    try {
      const availability = await checkUsername(parsed.data.username);
      if (!availability.available) {
        toast.error(availability.reason ?? "That username is taken");
        return;
      }

      const { profile } = await createProfile(parsed.data);
      setActiveProfileId(profile.id);
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Page created as draft");
      setCreateOpen(false);
      resetForm();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create page");
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          className={cn(
            "group flex items-center gap-2 rounded-full border border-clad-border bg-clad-surface px-3 py-1.5 text-sm font-medium text-clad-ink transition-colors outline-none",
            "hover:border-clad-accent/25 hover:bg-clad-surface-2 data-[state=open]:border-clad-accent/30 data-[state=open]:bg-clad-surface-2",
          )}
        >
          <span className="max-w-[140px] truncate">
            {activeProfile.displayName ?? activeProfile.username}
          </span>
          <CaretDown
            className="h-4 w-4 text-clad-ink-muted transition-transform group-data-[state=open]:rotate-180"
            weight="bold"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          collisionPadding={16}
          className="w-[min(16rem,calc(100vw-2rem))] max-h-[min(24rem,calc(100vh-6rem))] overflow-y-auto overscroll-y-contain scrollbar-none"
        >
          <DropdownMenuGroup className="p-1.5">
            {profiles.map((profile) => {
              const isActive = profile.id === activeProfile.id;
              return (
                <DropdownMenuItem
                  key={profile.id}
                  onClick={() => void switchProfile(profile.id)}
                  className={cn(
                    "flex flex-col items-start gap-1 py-2",
                    isActive && "bg-clad-accent/10 focus:bg-clad-accent/10 data-[highlighted]:bg-clad-accent/10",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        "min-w-0 truncate text-sm leading-tight",
                        isActive
                          ? "font-semibold text-clad-accent"
                          : "font-medium text-clad-ink",
                      )}
                    >
                      {profile.displayName ?? profile.username}
                    </span>
                    <PublishStatusBadge published={profile.published} />
                  </div>
                  <span className="font-mono text-xs text-clad-ink-muted">
                    @{profile.username} · {PROFILE_TYPE_LABELS[profile.profileType]}
                  </span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>

          {showAddPage ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="p-1.5">
                <DropdownMenuItem
                  onClick={handleAddPageClick}
                  className="text-clad-accent focus:text-clad-accent data-[highlighted]:text-clad-accent"
                >
                  <Plus className="h-4 w-4" weight="bold" />
                  Add page
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <Modal
        open={createOpen}
        onOpenChange={(next) => {
          setCreateOpen(next);
          if (!next) resetForm();
        }}
      >
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>Create a new page</ModalTitle>
          </ModalHeader>
          <div className="space-y-4">
            <p className="text-sm text-clad-ink-muted">
              New pages start as drafts. Publish from page settings when ready.
            </p>
            <div className="space-y-2">
              <label
                className="text-sm font-medium text-clad-ink"
                htmlFor="new-page-name"
              >
                Name
              </label>
              <Input
                id="new-page-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Alex Rivera"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-medium text-clad-ink"
                htmlFor="new-page-username"
              >
                Username
              </label>
              <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface focus-within:border-clad-accent">
                <span className="flex items-center border-r border-clad-border bg-clad-surface-2 px-3 font-mono text-sm text-clad-ink-muted">
                  /
                </span>
                <Input
                  id="new-page-username"
                  value={username}
                  onChange={(event) =>
                    setUsername(event.target.value.toLowerCase().trim())
                  }
                  placeholder="yourname"
                  className="border-0 font-mono focus-visible:ring-0"
                />
              </div>
            </div>
            <ProfileTypeField
              value={profileType}
              onChange={setProfileType}
              disabled={creating}
            />
          </div>
          <ModalFooter>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={
                creating ||
                displayName.trim().length < 2 ||
                username.trim().length < 3
              }
              onClick={() => void handleCreatePage()}
            >
              Create page
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
