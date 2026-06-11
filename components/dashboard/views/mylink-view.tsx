"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CaretDown,
  Check,
  CircleNotch,
  Copy,
  DeviceMobile,
  DotsSixVertical,
  GearSix,
  LinkSimple,
  PencilSimple,
  Plus,
  PlusCircle,
  Sparkle,
  Trash,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { ProfessionField } from "@/components/dashboard/profession-field";
import {
  computeSeoPreview,
  SeoPreview,
  type SeoPreviewData,
} from "@/components/dashboard/seo-preview";
import { PageSeoPanel } from "@/components/dashboard/views/page-seo-panel";
import {
  PageSettingsPanel,
  type AppearancePreviewData,
} from "@/components/dashboard/views/page-settings-panel";
import { SkinPicker } from "@/components/dashboard/views/skin-view";
import { PlatformIcon } from "@/components/icons/platform-icon";
import {
  AlertModal,
  AlertModalAction,
  AlertModalCancel,
  AlertModalContent,
  AlertModalDescription,
  AlertModalFooter,
  AlertModalHeader,
  AlertModalTitle,
} from "@/components/ui/alert-modal";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { LinkDto, ProfileDto } from "@/lib/api/types";
import {
  MYLINK_PAGE_TABS,
  mylinkTabFromSlug,
  mylinkTabHref,
} from "@/lib/dashboard/mylink-tabs";
import { dashboardRoutes } from "@/lib/dashboard/nav";
import {
  useCreateLink,
  useDeleteLink,
  useReorderLinks,
  useUpdateLink,
  useUpdateProfile,
} from "@/lib/hooks/use-profile";
import { isValidProfessionId, type ProfessionId } from "@/lib/professions";
import { toast } from "@/lib/toast";
import {
  getPlatform,
  isPresetPlatform,
  PLATFORMS,
  PRESET_PLATFORMS,
  type PlatformId,
} from "@/lib/links/platforms";
import { cn } from "@/lib/utils";
import {
  createLinkSchema,
  updateProfileSchema,
} from "@/lib/validations/profile";

type MyLinkViewProps = {
  profile: ProfileDto;
};

function useOrigin() {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return origin;
}

/* ── Copy page URL pill ── */

function PageUrlBar({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const origin = useOrigin();
  const pageUrl = origin ? `${origin}/${username}` : `/${username}`;

  async function handleCopy() {
    const url = origin
      ? `${origin}/${username}`
      : `${window.location.origin}/${username}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex min-w-0 items-center gap-1 rounded-full border border-clad-border bg-clad-surface-2 p-1 pl-1">
      <a
        href={pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${pageUrl} in a new tab`}
        className="flex min-w-0 flex-1 items-center gap-0 truncate rounded-full py-1.5 pr-2 pl-2.5 transition-colors hover:bg-clad-surface cursor-open-tab"
      >
        <span className="min-w-0 truncate font-mono text-xs text-clad-ink-muted sm:text-sm">
          {origin}/
        </span>
        <span className="shrink-0 text-sm font-medium text-clad-ink">
          {username}
        </span>
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="ml-1 flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-clad-border bg-clad-surface px-3.5 text-xs font-semibold text-clad-ink shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-colors hover:bg-clad-surface-2"
      >
        <Copy className="h-3.5 w-3.5" weight="duotone" />
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}

/* ── Profile header (avatar, name, socials) ── */

function ProfileEditModal({
  profile,
  open,
  onOpenChange,
}: {
  profile: ProfileDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const updateProfile = useUpdateProfile();
  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [username, setUsername] = useState(profile.username);
  const [profession, setProfession] = useState<ProfessionId | "">(
    profile.profession && isValidProfessionId(profile.profession)
      ? profile.profession
      : "",
  );
  const [professionOther, setProfessionOther] = useState(
    profile.professionOther ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const origin = useOrigin();

  useEffect(() => {
    if (open) {
      setDisplayName(profile.displayName ?? "");
      setBio(profile.bio ?? "");
      setUsername(profile.username);
      setProfession(
        profile.profession && isValidProfessionId(profile.profession)
          ? profile.profession
          : "",
      );
      setProfessionOther(profile.professionOther ?? "");
      setError(null);
    }
  }, [open, profile]);

  async function handleSave() {
    setError(null);
    const parsed = updateProfileSchema.safeParse({
      displayName,
      bio,
      username,
      ...(profession
        ? {
            profession,
            professionOther: profession === "other" ? professionOther : null,
          }
        : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }

    try {
      await updateProfile.mutateAsync(parsed.data);
      toast.success("Profile updated");
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save changes";
      setError(message);
      toast.error(message);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Edit profile</ModalTitle>
        </ModalHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink">
              Display name
            </label>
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
          <ProfessionField
            profession={profession}
            professionOther={professionOther}
            onProfessionChange={setProfession}
            onProfessionOtherChange={setProfessionOther}
            disabled={updateProfile.isPending}
            professionId="edit-profession"
            otherId="edit-profession-other"
          />
          <div className="space-y-2">
            <label className="text-sm font-medium text-clad-ink">
              Public URL
            </label>
            <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface focus-within:border-clad-accent">
              <span className="flex max-w-[50%] shrink-0 items-center truncate border-r border-clad-border bg-clad-surface-2 px-3 font-mono text-xs text-clad-ink-muted sm:px-4 sm:text-sm">
                {origin ? `${origin}/` : "/"}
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

        {error ? <p className="text-sm text-clad-error">{error}</p> : null}

        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? (
              <CircleNotch className="h-4 w-4 animate-spin" />
            ) : (
              "Save changes"
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function EnhanceModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle className="flex items-center gap-2">
            <Sparkle className="h-5 w-5 text-clad-accent" weight="duotone" />
            Enhance your page
          </ModalTitle>
        </ModalHeader>
        <p className="text-sm leading-relaxed text-clad-ink-muted">
          AI-powered profile enhancement is on the way. Soon you&apos;ll be able
          to polish your bio, suggest link layouts, and tune your page style in
          one click.
        </p>
        <ModalFooter>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Got it
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function ProfileHeader({
  profile,
  onAddLink,
}: {
  profile: ProfileDto;
  onAddLink: () => void;
}) {
  const [editOpen, setEditOpen] = useState(false);

  const socialLinks = profile.links
    .filter((link) => link.enabled && isPresetPlatform(link.platform))
    .slice(0, 5);

  return (
    <div className="flex items-center gap-4">
      <Avatar
        name={profile.displayName ?? profile.username}
        size="lg"
        className="h-16 w-16 border-2 text-xl shadow-[0_6px_24px_var(--clad-shadow-layer)] sm:h-[72px] sm:w-[72px]"
      />

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="truncate font-display text-lg font-bold tracking-tight text-clad-ink sm:text-xl">
            {profile.displayName ?? profile.username}
          </h2>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label="Edit profile"
            className="shrink-0 cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface hover:text-clad-ink"
          >
            <PencilSimple className="h-4 w-4" weight="duotone" />
          </button>
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          {socialLinks.map((link) => (
            <span
              key={link.id}
              title={link.title}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink shadow-[0_1px_3px_var(--clad-shadow-layer)]"
            >
              <PlatformIcon platform={link.platform} className="h-4 w-4" />
            </span>
          ))}
          <button
            type="button"
            onClick={onAddLink}
            aria-label="Add link"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-clad-border-strong text-clad-ink-muted transition-colors hover:border-clad-accent hover:text-clad-accent"
          >
            <Plus className="h-4 w-4" weight="bold" />
          </button>
        </div>
      </div>

      <ProfileEditModal
        profile={profile}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </div>
  );
}

/* ── Platform picker + add link form ── */

function PlatformSelect({
  value,
  onChange,
  className,
}: {
  value: PlatformId;
  onChange: (platform: PlatformId) => void;
  className?: string;
}) {
  const social = PRESET_PLATFORMS.filter((p) => p.category === "social");
  const professional = PRESET_PLATFORMS.filter(
    (p) => p.category === "professional",
  );
  const other = PLATFORMS.filter((p) => p.id === "custom");
  const selected = getPlatform(value);

  return (
    <Dropdown id="platform-select-dropdown">
      <DropdownTrigger
        aria-label="Platform"
        className={cn(
          "group flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-clad-md border border-clad-border-strong bg-clad-surface px-3 text-sm text-clad-ink transition-colors hover:border-clad-accent/25 focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15 aria-expanded:border-clad-accent/30",
          className,
        )}
      >
        <PlatformIcon platform={value} className="h-4 w-4 shrink-0" />
        <span className="max-w-[5.5rem] truncate font-medium sm:max-w-[6.5rem]">
          {selected.name}
        </span>
        <CaretDown
          className="ml-auto h-3.5 w-3.5 shrink-0 text-clad-ink-muted transition-transform group-aria-expanded:rotate-180"
          weight="bold"
        />
      </DropdownTrigger>

      <DropdownContent
        align="start"
        matchTriggerWidth
        role="listbox"
        className="max-h-72 w-56 overflow-y-auto"
      >
        <DropdownGroup label="Social">
          {social.map((platform) => (
            <DropdownItem
              key={platform.id}
              role="option"
              active={value === platform.id}
              onClick={() => onChange(platform.id)}
            >
              <PlatformIcon
                platform={platform.id}
                className="h-4 w-4 shrink-0"
              />
              {platform.name}
            </DropdownItem>
          ))}
        </DropdownGroup>
        <DropdownGroup label="Professional">
          {professional.map((platform) => (
            <DropdownItem
              key={platform.id}
              role="option"
              active={value === platform.id}
              onClick={() => onChange(platform.id)}
            >
              <PlatformIcon
                platform={platform.id}
                className="h-4 w-4 shrink-0"
              />
              {platform.name}
            </DropdownItem>
          ))}
        </DropdownGroup>
        <DropdownGroup label="Other">
          {other.map((platform) => (
            <DropdownItem
              key={platform.id}
              role="option"
              active={value === platform.id}
              onClick={() => onChange(platform.id)}
            >
              <PlatformIcon
                platform={platform.id}
                className="h-4 w-4 shrink-0"
              />
              {platform.name}
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownContent>
    </Dropdown>
  );
}

function AddLinkForm({ onDone }: { onDone: () => void }) {
  const createLink = useCreateLink();
  const [platform, setPlatform] = useState<PlatformId>("instagram");
  const [username, setUsername] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const preset = getPlatform(platform);
  const isCustom = platform === "custom";

  async function handleAdd() {
    setError(null);

    const input = isCustom
      ? { platform: "custom" as const, title, url }
      : { platform, username };

    const parsed = createLinkSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the link details");
      return;
    }

    try {
      await createLink.mutateAsync(input);
      toast.success("Link added");
      onDone();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not add link";
      setError(message);
      toast.error(message);
    }
  }

  return (
    <div className="rounded-clad-lg border border-clad-accent/30 bg-clad-surface p-4 shadow-[0_4px_20px_var(--clad-shadow-layer)]">
      {isCustom ? (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <PlatformSelect
              value={platform}
              onChange={setPlatform}
              className="w-36 sm:w-40"
            />
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Title (e.g. Portfolio)"
              className="min-w-0 flex-1"
              autoFocus
            />
          </div>
          <Input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://yoursite.com"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <PlatformSelect
              value={platform}
              onChange={setPlatform}
              className="w-36 sm:w-40"
            />
            <Input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder={preset.placeholder}
              className="min-w-0 flex-1"
              autoFocus
            />
          </div>
          <p className="text-xs text-clad-ink-muted">{preset.usernameHint}</p>
        </div>
      )}

      {error ? <p className="mt-3 text-sm text-clad-error">{error}</p> : null}

      <div className="mt-4 flex gap-2">
        <Button size="sm" onClick={handleAdd} disabled={createLink.isPending}>
          {createLink.isPending ? (
            <CircleNotch className="h-4 w-4 animate-spin" />
          ) : (
            "Add link"
          )}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

/* ── Link card ── */

function LinkCard({ link }: { link: LinkDto }) {
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();

  const preset = getPlatform(link.platform);
  const isPreset = isPresetPlatform(link.platform);

  const initialUsername = useMemo(
    () => (isPreset ? (preset.parseUsername(link.url) ?? "") : ""),
    [isPreset, link.url, preset],
  );

  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [username, setUsername] = useState(initialUsername);
  const [error, setError] = useState<string | null>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id, disabled: editing });

  const sortableStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  async function handleSave() {
    setError(null);

    try {
      if (isPreset) {
        await updateLink.mutateAsync({
          id: link.id,
          input: { platform: link.platform as PlatformId, username },
        });
      } else {
        await updateLink.mutateAsync({
          id: link.id,
          input: { platform: "custom", title, url },
        });
      }
      setEditing(false);
      toast.success("Link updated");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save link";
      setError(message);
      toast.error(message);
    }
  }

  async function handleToggle() {
    try {
      await updateLink.mutateAsync({
        id: link.id,
        input: { enabled: !link.enabled },
      });
      toast.success(link.enabled ? "Link hidden" : "Link visible");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update link");
    }
  }

  async function handleDelete() {
    try {
      await deleteLink.mutateAsync(link.id);
      setDeleteOpen(false);
      toast.success("Link removed");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete link";
      setError(message);
      toast.error(message);
    }
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={sortableStyle}
        className={cn(isDragging && "relative z-20")}
      >
        <div
          className={cn(
            "rounded-clad-lg border border-clad-border bg-clad-surface p-4 shadow-[0_1px_3px_var(--clad-shadow-layer)] transition-[opacity,box-shadow]",
            !link.enabled && "opacity-55",
            isDragging &&
              "shadow-[0_12px_40px_var(--clad-shadow-layer)] ring-2 ring-clad-accent/25",
          )}
        >
          {/* top row: handle / title / toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={cn(
                "flex shrink-0 touch-none items-center justify-center rounded-clad-md p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink",
                editing
                  ? "cursor-not-allowed opacity-30"
                  : "cursor-grab active:cursor-grabbing",
              )}
              aria-label={`Reorder ${link.title}`}
              disabled={editing}
              {...attributes}
              {...listeners}
            >
              <DotsSixVertical className="size-5" weight="bold" />
            </button>

            {editing ? (
              <div className="grid min-w-0 flex-1 gap-2">
                {isPreset ? (
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-clad-md border border-clad-border bg-clad-surface-2 text-clad-ink">
                      <PlatformIcon
                        platform={link.platform}
                        className="h-4 w-4"
                      />
                    </span>
                    <Input
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder={preset.placeholder}
                      className="h-10 min-w-0 flex-1"
                    />
                  </div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      className="h-10"
                    />
                    <Input
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                      className="h-10 font-mono text-xs"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <p className="truncate text-sm font-semibold text-clad-ink sm:text-[15px]">
                  {link.title}
                </p>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="shrink-0 cursor-pointer rounded-full p-1 text-clad-ink-muted transition-colors hover:bg-clad-surface-2 hover:text-clad-ink"
                  aria-label={`Edit ${link.title}`}
                >
                  <PencilSimple className="h-4 w-4" weight="duotone" />
                </button>
              </div>
            )}

            {editing ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={updateLink.isPending}
                  className="cursor-pointer text-clad-success transition-colors hover:opacity-80"
                  aria-label="Save link"
                >
                  <Check className="h-5 w-5" weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTitle(link.title);
                    setUrl(link.url);
                    setUsername(initialUsername);
                    setError(null);
                    setEditing(false);
                  }}
                  className="cursor-pointer text-clad-ink-muted transition-colors hover:text-clad-ink"
                  aria-label="Cancel edit"
                >
                  <X className="h-5 w-5" weight="bold" />
                </button>
              </div>
            ) : (
              <Switch
                checked={link.enabled}
                onCheckedChange={() => void handleToggle()}
                disabled={updateLink.isPending}
                aria-label={`Toggle ${link.title}`}
              />
            )}
          </div>

          {/* bottom row: type icons / delete */}
          {!editing ? (
            <div className="mt-2.5 flex items-center gap-1.5 pl-10">
              <span className="flex h-7 w-7 items-center justify-center rounded-clad-sm border border-clad-border bg-clad-surface-2 text-clad-ink-muted">
                <PlatformIcon
                  platform={link.platform}
                  className="h-3.5 w-3.5"
                />
              </span>
              <span
                className="flex h-7 max-w-44 items-center gap-1 truncate rounded-clad-sm border border-clad-border bg-clad-surface-2 px-2 font-mono text-[10px] text-clad-ink-muted sm:max-w-60"
                title={link.url}
              >
                <LinkSimple className="h-3 w-3 shrink-0" weight="bold" />
                <span className="truncate">
                  {isPreset && initialUsername
                    ? `@${initialUsername.replace(/^@/, "")}`
                    : link.url.replace(/^https?:\/\//, "")}
                </span>
              </span>

              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                disabled={deleteLink.isPending}
                className="ml-auto cursor-pointer rounded-full p-1.5 text-clad-ink-muted transition-colors hover:bg-clad-error/10 hover:text-clad-error"
                aria-label={`Delete ${link.title}`}
              >
                <Trash className="h-4 w-4" weight="duotone" />
              </button>
            </div>
          ) : null}

          {error ? (
            <p className="mt-2 text-sm text-clad-error">{error}</p>
          ) : null}
        </div>
      </div>

      <AlertModal open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertModalContent>
          <AlertModalHeader>
            <AlertModalTitle>Delete link?</AlertModalTitle>
            <AlertModalDescription>
              This will remove{" "}
              <span className="font-medium text-clad-ink">{link.title}</span>{" "}
              from your page. This cannot be undone.
            </AlertModalDescription>
          </AlertModalHeader>
          <AlertModalFooter>
            <AlertModalCancel disabled={deleteLink.isPending}>
              Cancel
            </AlertModalCancel>
            <AlertModalAction
              destructive
              disabled={deleteLink.isPending}
              onClick={() => void handleDelete()}
            >
              {deleteLink.isPending ? (
                <CircleNotch className="size-4 animate-spin" />
              ) : (
                "Delete link"
              )}
            </AlertModalAction>
          </AlertModalFooter>
        </AlertModalContent>
      </AlertModal>
    </>
  );
}

/* ── Link list with drag & drop ── */

function LinkList({
  links,
  adding,
  onStartAdding,
}: {
  links: LinkDto[];
  adding: boolean;
  onStartAdding: () => void;
}) {
  const reorderLinks = useReorderLinks();
  const [orderedLinks, setOrderedLinks] = useState(links);

  useEffect(() => {
    setOrderedLinks(links);
  }, [links]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    setOrderedLinks((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      const next = arrayMove(items, oldIndex, newIndex);
      reorderLinks.mutate(next.map((item) => item.id));
      return next;
    });
  }

  if (orderedLinks.length === 0 && !adding) {
    return (
      <div className="rounded-clad-lg border border-dashed border-clad-border-strong bg-clad-surface/60 p-10 text-center">
        <p className="font-display text-lg font-bold text-clad-ink">
          No links yet
        </p>
        <p className="mx-auto mt-2 max-w-xs text-sm text-clad-ink-muted">
          Add social profiles, booking links, or your portfolio.
        </p>
        <Button className="mt-6" onClick={onStartAdding}>
          <Plus className="h-4 w-4" weight="bold" />
          Add your first link
        </Button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedLinks.map((link) => link.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {orderedLinks.map((link) => (
            <LinkCard key={link.id} link={link} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

/* ── MyLink view ── */

/** Matches sidebar preview `sticky top-24` (topnav + breathing room). */
const SEO_SCROLL_OFFSET = 96;

export function MyLinkView({ profile }: MyLinkViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activePage = mylinkTabFromSlug(searchParams.get("tab"));
  const seoAnchorRef = useRef<HTMLDivElement>(null);
  const [adding, setAdding] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [enhanceOpen, setEnhanceOpen] = useState(false);
  const [seoPreview, setSeoPreview] = useState<SeoPreviewData>(() =>
    computeSeoPreview(profile),
  );
  const [appearancePreview, setAppearancePreview] =
    useState<AppearancePreviewData>(() => ({
      fontId: profile.fontId,
      accentColor: profile.accentColor,
    }));

  const handleSeoPreviewChange = useCallback((preview: SeoPreviewData) => {
    setSeoPreview(preview);
  }, []);

  const handleAppearancePreviewChange = useCallback(
    (preview: AppearancePreviewData) => {
      setAppearancePreview(preview);
    },
    [],
  );

  const handleAddLink = useCallback(() => {
    if (activePage !== "Links") {
      router.replace(mylinkTabHref("Links"), { scroll: false });
    }
    setAdding(true);
  }, [activePage, router]);

  useEffect(() => {
    if (activePage === "Page SEO") {
      setSeoPreview(computeSeoPreview(profile));
    }
  }, [activePage, profile]);

  useEffect(() => {
    if (activePage === "Settings") {
      setAppearancePreview({
        fontId: profile.fontId,
        accentColor: profile.accentColor,
      });
    }
  }, [activePage, profile]);

  useEffect(() => {
    if (activePage !== "Page SEO") return;

    const anchor = seoAnchorRef.current;
    if (!anchor) return;

    const scrollToSeo = () => {
      if (!window.matchMedia("(min-width: 1024px)").matches) return;

      const top =
        window.scrollY + anchor.getBoundingClientRect().top - SEO_SCROLL_OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    };

    requestAnimationFrame(scrollToSeo);
  }, [activePage]);

  const showSeoSidebar = activePage === "Page SEO";
  const previewProfile = useMemo(
    () =>
      activePage === "Settings"
        ? { ...profile, ...appearancePreview }
        : profile,
    [activePage, profile, appearancePreview],
  );
  const sidebarPreview = useMemo(
    () =>
      showSeoSidebar ? (
        <SeoPreview username={profile.username} preview={seoPreview} />
      ) : (
        <PhonePreview profile={previewProfile} />
      ),
    [showSeoSidebar, profile.username, previewProfile, seoPreview],
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px]">
      {/* ── Editor column ── */}
      <div className="min-w-0 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="font-display text-3xl font-bold tracking-tight text-clad-ink sm:text-4xl">
            MyLink
          </h1>
          <PageUrlBar username={profile.username} />
        </div>

        <ProfileHeader profile={profile} onAddLink={handleAddLink} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <h2 className="font-display text-lg font-bold tracking-tight text-clad-ink">
            Your Page
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEnhanceOpen(true)}
            >
              <Sparkle className="h-4 w-4 text-clad-accent" weight="duotone" />
              Enhance
            </Button>
            {/* TODO: multi page */}
            {/* <Button size="sm" title="Coming soon">
              <Plus className="h-4 w-4" weight="bold" />
              Add Page
            </Button> */}
            <Button variant="secondary" size="icon" className="h-9 w-9" asChild>
              <Link href={dashboardRoutes.settings} aria-label="Page settings">
                <GearSix className="h-4 w-4" weight="duotone" />
              </Link>
            </Button>
          </div>
        </div>

        {/* page tabs */}
        <div className="flex items-center rounded-full border border-clad-border bg-clad-surface-2/80 p-1">
          {MYLINK_PAGE_TABS.map((tab) => (
            <Link
              key={tab}
              href={mylinkTabHref(tab)}
              scroll={false}
              replace
              className={cn(
                "flex-1 rounded-full px-3 py-2 text-center text-sm font-medium transition-all",
                activePage === tab
                  ? "bg-clad-surface text-clad-ink shadow-[0_2px_8px_var(--clad-shadow-layer)]"
                  : "text-clad-ink-muted hover:text-clad-ink",
              )}
            >
              {tab}
            </Link>
          ))}
        </div>

        {activePage === "Links" ? (
          <>
            {!adding ? (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-br from-clad-accent to-clad-accent-mid text-sm font-semibold text-white shadow-[0_4px_20px_var(--clad-accent-glow)] transition-all hover:-translate-y-px hover:shadow-[0_6px_28px_var(--clad-accent-glow)] active:scale-[0.99]"
              >
                <PlusCircle className="h-5 w-5" weight="fill" />
                Add Link
              </button>
            ) : (
              <AddLinkForm onDone={() => setAdding(false)} />
            )}

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-clad-ink">Link List</h3>
              <LinkList
                links={profile.links}
                adding={adding}
                onStartAdding={() => setAdding(true)}
              />
            </div>
          </>
        ) : activePage === "Skins" ? (
          <div className="space-y-4">
            <p className="text-sm text-clad-ink-muted">
              Pick a skin for your public page. Changes update the preview
              instantly.
            </p>
            <SkinPicker profile={profile} />
          </div>
        ) : activePage === "Page SEO" ? (
          <div ref={seoAnchorRef}>
            <PageSeoPanel
              profile={profile}
              onPreviewChange={handleSeoPreviewChange}
            />
          </div>
        ) : (
          <PageSettingsPanel
            profile={profile}
            onPreviewChange={handleAppearancePreviewChange}
          />
        )}

        <EnhanceModal open={enhanceOpen} onOpenChange={setEnhanceOpen} />
      </div>

      {/* ── Sticky preview (desktop) ── */}
      <div className="hidden lg:block">
        <div className="sticky top-24">{sidebarPreview}</div>
      </div>

      {/* ── Preview (mobile overlay) ── */}
      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        className="fixed bottom-24 right-4 z-40 flex h-12 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-br from-clad-accent to-clad-accent-mid px-5 text-sm font-semibold text-white shadow-[0_8px_28px_var(--clad-accent-glow)] transition-transform active:scale-95 md:bottom-6 lg:hidden"
      >
        <DeviceMobile className="h-5 w-5" weight="duotone" />
        {showSeoSidebar ? "SEO Preview" : "Preview"}
      </button>

      {previewOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 p-6 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={showSeoSidebar ? "SEO preview" : "Page preview"}
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarPreview}
          </div>
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            aria-label="Close preview"
            className="mt-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            <X className="h-5 w-5" weight="bold" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
