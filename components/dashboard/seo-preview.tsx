import { Image as ImageIcon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import type { ProfileDto } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export type SeoPreviewData = {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
};

type SeoPreviewFields = {
  seoTitle?: string;
  seoDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  twitterImageUrl?: string;
};

export function computeSeoPreview(
  profile: Pick<ProfileDto, "username" | "displayName" | "bio"> &
    Partial<
      Pick<
        ProfileDto,
        | "seoTitle"
        | "seoDescription"
        | "ogTitle"
        | "ogDescription"
        | "ogImageUrl"
        | "twitterImageUrl"
      >
    >,
  fields?: SeoPreviewFields,
): SeoPreviewData {
  const displayName = profile.displayName ?? profile.username;
  const fallbackTitle = `${displayName} — Cladly`;
  const fallbackDescription =
    profile.bio ?? `${displayName}'s links on Cladly.`;

  const seoTitle = fields?.seoTitle ?? profile.seoTitle ?? "";
  const seoDescription = fields?.seoDescription ?? profile.seoDescription ?? "";
  const ogTitle = fields?.ogTitle ?? profile.ogTitle ?? "";
  const ogDescription = fields?.ogDescription ?? profile.ogDescription ?? "";
  const ogImageUrl = fields?.ogImageUrl ?? profile.ogImageUrl ?? "";
  const twitterImageUrl = fields?.twitterImageUrl ?? profile.twitterImageUrl ?? "";

  const title = seoTitle.trim() || fallbackTitle;
  const description = seoDescription.trim() || fallbackDescription;
  const resolvedOgTitle = ogTitle.trim() || seoTitle.trim() || displayName;
  const resolvedOgDescription =
    ogDescription.trim() || seoDescription.trim() || fallbackDescription;
  const ogImage =
    ogImageUrl.trim() ||
    twitterImageUrl.trim() ||
    `/api/og/${profile.username}`;

  return {
    title,
    description,
    ogTitle: resolvedOgTitle,
    ogDescription: resolvedOgDescription,
    ogImage,
  };
}

type SeoPreviewProps = {
  username: string;
  preview: SeoPreviewData;
  className?: string;
  layout?: "stack" | "grid";
};

export function SeoPreview({
  username,
  preview,
  className,
  layout = "stack",
}: SeoPreviewProps) {
  return (
    <div
      className={cn(
        "gap-4",
        layout === "grid" ? "grid lg:grid-cols-2" : "flex flex-col",
        className,
      )}
    >
      <Card className="space-y-3 p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-clad-ink-muted">
          Google preview
        </p>
        <div className="space-y-1">
          <p className="truncate font-medium text-[#1a0dab]">{preview.title}</p>
          <p className="font-mono text-xs text-[#006621]">cladly.bio/{username}</p>
          <p className="line-clamp-3 text-sm text-clad-ink-muted">
            {preview.description}
          </p>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <p className="border-b border-clad-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-clad-ink-muted">
          Social card preview
        </p>
        {preview.ogImage ? (
          <div className="aspect-[1.91/1] w-full bg-clad-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview.ogImage}
              alt=""
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>
        ) : (
          <div className="flex aspect-[1.91/1] items-center justify-center bg-clad-surface-2 text-clad-ink-muted">
            <ImageIcon className="h-8 w-8 opacity-40" weight="duotone" />
          </div>
        )}
        <div className="space-y-1 px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-clad-ink-muted">
            cladly.bio
          </p>
          <p className="line-clamp-1 font-semibold text-clad-ink">
            {preview.ogTitle}
          </p>
          <p className="line-clamp-2 text-sm text-clad-ink-muted">
            {preview.ogDescription}
          </p>
        </div>
      </Card>
    </div>
  );
}
