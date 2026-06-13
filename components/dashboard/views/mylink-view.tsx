"use client";

import {
  CircleNotch,
  Copy,
  DeviceMobile,
  GearSix,
  PencilSimple,
  Plus,
  PlusCircle,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AddBlockModal } from "@/components/dashboard/blocks/add-block-modal";
import {
  BlockEditorModal,
  type BlockEditorState,
} from "@/components/dashboard/blocks/block-editor";
import { BlockList } from "@/components/dashboard/blocks/block-list";
import { PhonePreview } from "@/components/dashboard/phone-preview";
import { ProfessionField } from "@/components/dashboard/profession-field";
import {
  computeSeoPreview,
  SeoPreview,
  type SeoPreviewData,
} from "@/components/dashboard/seo-preview";
import { PageSeoPanel } from "@/components/dashboard/views/page-seo-panel";
import { PageSettingsPanel } from "@/components/dashboard/views/page-settings-panel";
import { CustomizeView } from "@/components/dashboard/views/customize-view";
import { SkinPicker } from "@/components/dashboard/views/skin-view";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import type { BlockDto, ProfileDto } from "@/lib/api/types";
import type { BlockType } from "@/lib/blocks/types";
import {
  MYLINK_PAGE_TABS,
  mylinkTabFromSlug,
  mylinkTabHref,
} from "@/lib/dashboard/mylink-tabs";
import { dashboardRoutes } from "@/lib/dashboard/nav";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { isValidProfessionId, type ProfessionId } from "@/lib/professions";
import { toast } from "@/lib/toast";
import { isPresetPlatform } from "@/lib/links/platforms";
import { cn } from "@/lib/utils";
import type { SkinCustomizationDto } from "@/lib/skins/tokens";
import { updateProfileSchema } from "@/lib/validations/profile";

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
  onAddBlock,
}: {
  profile: ProfileDto;
  onAddBlock: () => void;
}) {
  const [editOpen, setEditOpen] = useState(false);

  const socialPlatforms = profile.blocks
    .filter((block) => block.enabled)
    .flatMap((block) => {
      if (block.type === "link" && isPresetPlatform(block.config.platform)) {
        return [{ id: block.id, platform: block.config.platform, title: block.config.title }];
      }
      if (block.type === "social") {
        return block.config.items.map((item, index) => ({
          id: `${block.id}:${index}`,
          platform: item.platform,
          title: item.platform,
        }));
      }
      return [];
    })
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
          {socialPlatforms.map((item) => (
            <span
              key={item.id}
              title={item.title}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-clad-border bg-clad-surface text-clad-ink shadow-[0_1px_3px_var(--clad-shadow-layer)]"
            >
              <PlatformIcon platform={item.platform} className="h-4 w-4" />
            </span>
          ))}
          <button
            type="button"
            onClick={onAddBlock}
            aria-label="Add block"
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

/* ── MyLink view ── */

/** Matches sidebar preview `sticky top-24` (topnav + breathing room). */
const SEO_SCROLL_OFFSET = 96;

export function MyLinkView({ profile }: MyLinkViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activePage = mylinkTabFromSlug(searchParams.get("tab"));
  const seoAnchorRef = useRef<HTMLDivElement>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editorState, setEditorState] = useState<BlockEditorState | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [enhanceOpen, setEnhanceOpen] = useState(false);
  const [seoPreview, setSeoPreview] = useState<SeoPreviewData>(() =>
    computeSeoPreview(profile),
  );
  const [skinCustomizationPreview, setSkinCustomizationPreview] =
    useState<SkinCustomizationDto | null>(profile.skinCustomization);

  const handleSeoPreviewChange = useCallback((preview: SeoPreviewData) => {
    setSeoPreview(preview);
  }, []);

  const handleAddBlock = useCallback(() => {
    if (activePage !== "Blocks") {
      router.replace(mylinkTabHref("Blocks"), { scroll: false });
    }
    setAddOpen(true);
  }, [activePage, router]);

  const handlePickBlockType = useCallback((type: BlockType) => {
    setAddOpen(false);
    setEditorState({ mode: "create", type });
  }, []);

  const handleEditBlock = useCallback((block: BlockDto) => {
    setEditorState({ mode: "edit", block });
  }, []);

  useEffect(() => {
    if (activePage === "Page SEO") {
      setSeoPreview(computeSeoPreview(profile));
    }
  }, [activePage, profile]);

  useEffect(() => {
    if (activePage === "Customize") {
      setSkinCustomizationPreview(profile.skinCustomization);
    }
  }, [activePage, profile.skinCustomization, profile.skinId]);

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

  const previewProfile = useMemo(() => {
    if (activePage === "Customize") {
      return {
        ...profile,
        skinCustomization: skinCustomizationPreview,
      };
    }
    return profile;
  }, [activePage, profile, skinCustomizationPreview]);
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

        <ProfileHeader profile={profile} onAddBlock={handleAddBlock} />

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

        {activePage === "Blocks" ? (
          <>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-br from-clad-accent to-clad-accent-mid text-sm font-semibold text-white shadow-[0_4px_20px_var(--clad-accent-glow)] transition-all hover:-translate-y-px hover:shadow-[0_6px_28px_var(--clad-accent-glow)] active:scale-[0.99]"
            >
              <PlusCircle className="h-5 w-5" weight="fill" />
              Add Block
            </button>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-clad-ink">Your Blocks</h3>
              <BlockList
                blocks={profile.blocks}
                onEdit={handleEditBlock}
                onStartAdding={() => setAddOpen(true)}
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
        ) : activePage === "Customize" ? (
          <CustomizeView
            profile={profile}
            onCustomizationChange={setSkinCustomizationPreview}
          />
        ) : activePage === "Page SEO" ? (
          <div ref={seoAnchorRef}>
            <PageSeoPanel
              profile={profile}
              onPreviewChange={handleSeoPreviewChange}
            />
          </div>
        ) : (
          <PageSettingsPanel profile={profile} />
        )}

        <EnhanceModal open={enhanceOpen} onOpenChange={setEnhanceOpen} />
        <AddBlockModal
          open={addOpen}
          onOpenChange={setAddOpen}
          blocks={profile.blocks}
          onPick={handlePickBlockType}
        />
        <BlockEditorModal
          state={editorState}
          onClose={() => setEditorState(null)}
        />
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
            className="max-h-[85vh] w-full max-w-md overflow-y-auto scrollbar-none"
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
