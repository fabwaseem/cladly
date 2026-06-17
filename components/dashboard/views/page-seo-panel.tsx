"use client";

import {
  CircleNotch,
  Globe,
  MagnifyingGlass,
  ShareNetwork,
  TwitterLogo,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { AiGenerateCta } from "@/components/dashboard/ai-generate-cta";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { SeoGenerateModal } from "@/components/dashboard/seo/seo-generate-modal";
import {
  computeSeoPreview,
  type SeoPreviewData,
} from "@/components/dashboard/seo-preview";
import type { ProfileDto } from "@/lib/api/types";
import { removeUpload, replaceProfileImage } from "@/lib/api/upload-client";
import { useUpdateProfile } from "@/lib/hooks/use-profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { updateProfileSchema } from "@/lib/validations/profile";

type PageSeoPanelProps = {
  profile: ProfileDto;
  onPreviewChange?: (preview: SeoPreviewData) => void;
};

type SeoFormState = {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoCanonicalUrl: string;
  seoRobotsNoIndex: boolean;
  seoRobotsNoFollow: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  ogType: "website" | "profile" | "article";
  ogLocale: string;
  twitterCard: "summary" | "summary_large_image";
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  twitterSite: string;
  faviconUrl: string;
  themeColor: string;
};

function toFormState(profile: ProfileDto): SeoFormState {
  return {
    seoTitle: profile.seoTitle ?? "",
    seoDescription: profile.seoDescription ?? "",
    seoKeywords: profile.seoKeywords ?? "",
    seoCanonicalUrl: profile.seoCanonicalUrl ?? "",
    seoRobotsNoIndex: profile.seoRobotsNoIndex,
    seoRobotsNoFollow: profile.seoRobotsNoFollow,
    ogTitle: profile.ogTitle ?? "",
    ogDescription: profile.ogDescription ?? "",
    ogImageUrl: profile.ogImageUrl ?? "",
    ogType: (profile.ogType as SeoFormState["ogType"]) ?? "website",
    ogLocale: profile.ogLocale ?? "en_US",
    twitterCard:
      (profile.twitterCard as SeoFormState["twitterCard"]) ??
      "summary_large_image",
    twitterTitle: profile.twitterTitle ?? "",
    twitterDescription: profile.twitterDescription ?? "",
    twitterImageUrl: profile.twitterImageUrl ?? "",
    twitterSite: profile.twitterSite?.replace(/^@/, "") ?? "",
    faviconUrl: profile.faviconUrl ?? "",
    themeColor: profile.themeColor ?? "",
  };
}

function CharCount({
  value,
  max,
  className,
}: {
  value: string;
  max: number;
  className?: string;
}) {
  const count = value.length;
  return (
    <span
      className={cn(
        "font-mono text-[11px] tabular-nums",
        count > max ? "text-clad-error" : "text-clad-ink-muted",
        className,
      )}
    >
      {count}/{max}
    </span>
  );
}

function FieldLabel({
  label,
  hint,
  count,
}: {
  label: string;
  hint?: string;
  count?: { value: string; max: number };
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div>
        <label className="text-sm font-medium text-clad-ink">{label}</label>
        {hint ? (
          <p className="mt-0.5 text-xs text-clad-ink-muted">{hint}</p>
        ) : null}
      </div>
      {count ? <CharCount value={count.value} max={count.max} /> : null}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-clad-md border border-clad-border bg-clad-surface-2 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-clad-ink">{label}</p>
        <p className="mt-0.5 text-xs text-clad-ink-muted">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clad-accent-subtle text-clad-accent">
          {icon}
        </div>
        <div>
          <h3 className="font-display text-base font-bold text-clad-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-sm text-clad-ink-muted">{description}</p>
        </div>
      </div>
      {children}
    </Card>
  );
}

const textareaClassName =
  "flex min-h-24 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15";

export function PageSeoPanel({ profile, onPreviewChange }: PageSeoPanelProps) {
  const updateProfile = useUpdateProfile();
  const [form, setForm] = useState<SeoFormState>(() => toFormState(profile));
  const [error, setError] = useState<string | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [pendingOgFile, setPendingOgFile] = useState<File | null>(null);
  const [pendingTwitterFile, setPendingTwitterFile] = useState<File | null>(
    null,
  );
  const [pendingFaviconFile, setPendingFaviconFile] = useState<File | null>(
    null,
  );
  const [pendingOgPreview, setPendingOgPreview] = useState<string | null>(null);
  const [pendingTwitterPreview, setPendingTwitterPreview] = useState<
    string | null
  >(null);
  const [pendingFaviconPreview, setPendingFaviconPreview] = useState<
    string | null
  >(null);
  const [removeOgImage, setRemoveOgImage] = useState(false);
  const [removeTwitterImage, setRemoveTwitterImage] = useState(false);
  const [removeFavicon, setRemoveFavicon] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(toFormState(profile));
    setPendingOgFile(null);
    setPendingTwitterFile(null);
    setPendingFaviconFile(null);
    setRemoveOgImage(false);
    setRemoveTwitterImage(false);
    setRemoveFavicon(false);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (pendingOgPreview) URL.revokeObjectURL(pendingOgPreview);
      if (pendingTwitterPreview) URL.revokeObjectURL(pendingTwitterPreview);
      if (pendingFaviconPreview) URL.revokeObjectURL(pendingFaviconPreview);
    };
  }, [pendingOgPreview, pendingTwitterPreview, pendingFaviconPreview]);

  const preview = useMemo(
    () =>
      computeSeoPreview(profile, {
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        ogTitle: form.ogTitle,
        ogDescription: form.ogDescription,
        ogImageUrl: removeOgImage ? "" : pendingOgPreview || form.ogImageUrl,
        twitterImageUrl: removeTwitterImage
          ? ""
          : pendingTwitterPreview || form.twitterImageUrl,
      }),
    [
      form,
      profile,
      pendingOgPreview,
      pendingTwitterPreview,
      removeOgImage,
      removeTwitterImage,
    ],
  );

  useEffect(() => {
    onPreviewChange?.(preview);
  }, [preview, onPreviewChange]);

  const displayName = profile.displayName ?? profile.username;
  const fallbackTitle = `${displayName} — Cladly`;
  const fallbackDescription =
    profile.bio ?? `${displayName}'s links on Cladly.`;

  function patch<K extends keyof SeoFormState>(key: K, value: SeoFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    setError(null);
    setSaving(true);

    let ogImageUrl = form.ogImageUrl || null;
    let twitterImageUrl = form.twitterImageUrl || null;
    let faviconUrl = form.faviconUrl || null;

    try {
      if (removeOgImage) {
        await removeUpload(profile.id, "seo_og");
        ogImageUrl = null;
      } else if (pendingOgFile) {
        const result = await replaceProfileImage({
          profileId: profile.id,
          context: "seo_og",
          file: pendingOgFile,
        });
        ogImageUrl = result.url;
      }

      if (removeTwitterImage) {
        await removeUpload(profile.id, "seo_twitter");
        twitterImageUrl = null;
      } else if (pendingTwitterFile) {
        const result = await replaceProfileImage({
          profileId: profile.id,
          context: "seo_twitter",
          file: pendingTwitterFile,
        });
        twitterImageUrl = result.url;
      }

      if (removeFavicon) {
        await removeUpload(profile.id, "favicon");
        faviconUrl = null;
      } else if (pendingFaviconFile) {
        const result = await replaceProfileImage({
          profileId: profile.id,
          context: "favicon",
          file: pendingFaviconFile,
        });
        faviconUrl = result.url;
      }

      const payload = {
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
        seoKeywords: form.seoKeywords || null,
        seoCanonicalUrl: form.seoCanonicalUrl || null,
        seoRobotsNoIndex: form.seoRobotsNoIndex,
        seoRobotsNoFollow: form.seoRobotsNoFollow,
        ogTitle: form.ogTitle || null,
        ogDescription: form.ogDescription || null,
        ogImageUrl,
        ogType: form.ogType,
        ogLocale: form.ogLocale || null,
        twitterCard: form.twitterCard,
        twitterTitle: form.twitterTitle || null,
        twitterDescription: form.twitterDescription || null,
        twitterImageUrl,
        twitterSite: form.twitterSite || null,
        faviconUrl,
        themeColor: form.themeColor || null,
      };

      const parsed = updateProfileSchema.safeParse(payload);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Check your SEO fields");
        return;
      }

      await updateProfile.mutateAsync(parsed.data);
      setPendingOgFile(null);
      setPendingTwitterFile(null);
      setPendingFaviconFile(null);
      setRemoveOgImage(false);
      setRemoveTwitterImage(false);
      setRemoveFavicon(false);
      if (pendingOgPreview) URL.revokeObjectURL(pendingOgPreview);
      if (pendingTwitterPreview) URL.revokeObjectURL(pendingTwitterPreview);
      if (pendingFaviconPreview) URL.revokeObjectURL(pendingFaviconPreview);
      setPendingOgPreview(null);
      setPendingTwitterPreview(null);
      setPendingFaviconPreview(null);
      toast.success("SEO settings saved");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save SEO settings";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <AiGenerateCta
        feature="aiSeo"
        description="Send your profile, blocks, and current SEO to AI — get optimized titles, descriptions, and social cards."
        onGenerate={() => setGenerateOpen(true)}
      />

      <SeoGenerateModal
        profile={profile}
        open={generateOpen}
        onOpenChange={setGenerateOpen}
      />

      <p className="text-sm text-clad-ink-muted">
        Control how search engines and social platforms describe your page.
        Leave fields blank to fall back to your profile name and bio.
      </p>

      <div className="space-y-5">
        <SectionCard
          icon={<MagnifyingGlass className="h-5 w-5" weight="duotone" />}
          title="Search appearance"
          description="Title and description shown in Google and other search results."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <FieldLabel
                label="Page title"
                hint={`Default: ${fallbackTitle}`}
                count={{ value: form.seoTitle, max: 70 }}
              />
              <Input
                value={form.seoTitle}
                onChange={(event) => patch("seoTitle", event.target.value)}
                placeholder={fallbackTitle}
                maxLength={70}
              />
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="Meta description"
                hint={`Default: ${fallbackDescription}`}
                count={{ value: form.seoDescription, max: 320 }}
              />
              <textarea
                value={form.seoDescription}
                onChange={(event) =>
                  patch("seoDescription", event.target.value)
                }
                placeholder={fallbackDescription}
                maxLength={320}
                className={textareaClassName}
              />
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="Keywords"
                hint="Comma-separated. Optional — most search engines ignore these."
                count={{ value: form.seoKeywords, max: 500 }}
              />
              <Input
                value={form.seoKeywords}
                onChange={(event) => patch("seoKeywords", event.target.value)}
                placeholder="developer, portfolio, links"
                maxLength={500}
              />
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="Canonical URL"
                hint="Tell search engines the preferred URL for this page."
              />
              <Input
                value={form.seoCanonicalUrl}
                onChange={(event) =>
                  patch("seoCanonicalUrl", event.target.value)
                }
                placeholder={`https://cladly.bio/${profile.username}`}
              />
            </div>

            <div className="space-y-2">
              <ToggleRow
                label="Hide from search engines"
                description="Adds a noindex directive — your page won't appear in search results."
                checked={form.seoRobotsNoIndex}
                onChange={(checked) => patch("seoRobotsNoIndex", checked)}
              />
              <ToggleRow
                label="Don't follow links"
                description="Adds a nofollow directive — crawlers won't follow links on your page."
                checked={form.seoRobotsNoFollow}
                onChange={(checked) => patch("seoRobotsNoFollow", checked)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<ShareNetwork className="h-5 w-5" weight="duotone" />}
          title="Open Graph"
          description="How your page looks when shared on Facebook, LinkedIn, iMessage, and more."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <FieldLabel
                label="OG title"
                hint="Falls back to page title or display name."
                count={{ value: form.ogTitle, max: 95 }}
              />
              <Input
                value={form.ogTitle}
                onChange={(event) => patch("ogTitle", event.target.value)}
                placeholder={displayName}
                maxLength={95}
              />
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="OG description"
                count={{ value: form.ogDescription, max: 300 }}
              />
              <textarea
                value={form.ogDescription}
                onChange={(event) => patch("ogDescription", event.target.value)}
                placeholder={fallbackDescription}
                maxLength={300}
                className={textareaClassName}
              />
            </div>

            <ImageUploader
              label="OG image"
              hint="Used when your page is shared on social apps."
              recommendedSize="Recommended 1200×630"
              aspectClassName="aspect-[1200/630]"
              disabled={saving}
              value={removeOgImage ? null : form.ogImageUrl}
              pendingPreview={pendingOgPreview}
              onFileSelect={(file) => {
                if (pendingOgPreview) URL.revokeObjectURL(pendingOgPreview);
                setPendingOgFile(file);
                setPendingOgPreview(URL.createObjectURL(file));
                setRemoveOgImage(false);
              }}
              onRemove={() => {
                if (pendingOgPreview) URL.revokeObjectURL(pendingOgPreview);
                setPendingOgFile(null);
                setPendingOgPreview(null);
                setRemoveOgImage(true);
                patch("ogImageUrl", "");
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <FieldLabel label="OG type" />
                <Select
                  value={form.ogType}
                  onChange={(event) =>
                    patch(
                      "ogType",
                      event.target.value as SeoFormState["ogType"],
                    )
                  }
                >
                  <option value="website">Website</option>
                  <option value="profile">Profile</option>
                  <option value="article">Article</option>
                </Select>
              </div>
              <div className="space-y-2">
                <FieldLabel label="OG locale" />
                <Input
                  value={form.ogLocale}
                  onChange={(event) => patch("ogLocale", event.target.value)}
                  placeholder="en_US"
                  maxLength={16}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<TwitterLogo className="h-5 w-5" weight="duotone" />}
          title="Twitter / X card"
          description="Overrides for X (Twitter) link previews."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <FieldLabel label="Card type" />
              <Select
                value={form.twitterCard}
                onChange={(event) =>
                  patch(
                    "twitterCard",
                    event.target.value as SeoFormState["twitterCard"],
                  )
                }
              >
                <option value="summary_large_image">
                  Summary with large image
                </option>
                <option value="summary">Summary</option>
              </Select>
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="Twitter title"
                count={{ value: form.twitterTitle, max: 70 }}
              />
              <Input
                value={form.twitterTitle}
                onChange={(event) => patch("twitterTitle", event.target.value)}
                placeholder={displayName}
                maxLength={70}
              />
            </div>

            <div className="space-y-2">
              <FieldLabel
                label="Twitter description"
                count={{ value: form.twitterDescription, max: 200 }}
              />
              <textarea
                value={form.twitterDescription}
                onChange={(event) =>
                  patch("twitterDescription", event.target.value)
                }
                placeholder={fallbackDescription}
                maxLength={200}
                className={textareaClassName}
              />
            </div>

            <ImageUploader
              label="Twitter image"
              hint="Falls back to OG image if empty."
              recommendedSize="Recommended 1200×630"
              aspectClassName="aspect-[1200/630]"
              disabled={saving}
              value={removeTwitterImage ? null : form.twitterImageUrl}
              pendingPreview={pendingTwitterPreview}
              onFileSelect={(file) => {
                if (pendingTwitterPreview)
                  URL.revokeObjectURL(pendingTwitterPreview);
                setPendingTwitterFile(file);
                setPendingTwitterPreview(URL.createObjectURL(file));
                setRemoveTwitterImage(false);
              }}
              onRemove={() => {
                if (pendingTwitterPreview)
                  URL.revokeObjectURL(pendingTwitterPreview);
                setPendingTwitterFile(null);
                setPendingTwitterPreview(null);
                setRemoveTwitterImage(true);
                patch("twitterImageUrl", "");
              }}
            />

            <div className="space-y-2">
              <FieldLabel
                label="Twitter @site"
                hint="Your brand or personal handle."
              />
              <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface focus-within:border-clad-accent">
                <span className="flex items-center border-r border-clad-border bg-clad-surface-2 px-3 text-sm text-clad-ink-muted">
                  @
                </span>
                <Input
                  value={form.twitterSite}
                  onChange={(event) =>
                    patch(
                      "twitterSite",
                      event.target.value.replace(/^@/, "").slice(0, 15),
                    )
                  }
                  className="border-0 focus-visible:ring-0"
                  placeholder="yourhandle"
                  maxLength={15}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Globe className="h-5 w-5" weight="duotone" />}
          title="Browser"
          description="Favicon and theme color for browser tabs and mobile home screens."
        >
          <div className="space-y-4">
            <ImageUploader
              label="Favicon"
              hint="Shown in browser tabs and when saved to a home screen."
              recommendedSize="Square, ideally 192×192"
              aspectClassName="aspect-square max-w-40"
              disabled={saving}
              value={removeFavicon ? null : form.faviconUrl}
              pendingPreview={pendingFaviconPreview}
              onFileSelect={(file) => {
                if (pendingFaviconPreview)
                  URL.revokeObjectURL(pendingFaviconPreview);
                setPendingFaviconFile(file);
                setPendingFaviconPreview(URL.createObjectURL(file));
                setRemoveFavicon(false);
              }}
              onRemove={() => {
                if (pendingFaviconPreview)
                  URL.revokeObjectURL(pendingFaviconPreview);
                setPendingFaviconFile(null);
                setPendingFaviconPreview(null);
                setRemoveFavicon(true);
                patch("faviconUrl", "");
              }}
            />

            <div className="space-y-2">
              <FieldLabel
                label="Theme color"
                hint="Hex color for mobile browser chrome."
              />
              <div className="flex items-center gap-3">
                <Input
                  value={form.themeColor}
                  onChange={(event) => patch("themeColor", event.target.value)}
                  placeholder="#5B4FE8"
                  maxLength={7}
                  className="font-mono"
                />
                {/^#[0-9a-fA-F]{6}$/.test(form.themeColor) ? (
                  <span
                    className="h-10 w-10 shrink-0 rounded-clad-md border border-clad-border"
                    style={{ backgroundColor: form.themeColor }}
                    aria-hidden
                  />
                ) : null}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {error ? <p className="text-sm text-clad-error">{error}</p> : null}

      <div className="flex items-center justify-end gap-3 max-lg:-mt-1 max-lg:pb-8 lg:pb-0">
        <Button
          onClick={handleSave}
          disabled={saving || updateProfile.isPending}
        >
          {updateProfile.isPending ? (
            <CircleNotch className="h-4 w-4 animate-spin" />
          ) : (
            "Save SEO settings"
          )}
        </Button>
      </div>
    </div>
  );
}
