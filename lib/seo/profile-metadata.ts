import type { Metadata } from "next";

export type ProfileSeoFields = {
  username: string;
  displayName: string | null;
  bio: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  seoCanonicalUrl: string | null;
  seoRobotsNoIndex: boolean;
  seoRobotsNoFollow: boolean;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  ogType: string | null;
  ogLocale: string | null;
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImageUrl: string | null;
  twitterSite: string | null;
  faviconUrl: string | null;
  themeColor: string | null;
};

export type ProfileMetadataOptions = {
  pageUrl?: string;
  fallbackOgImage?: string;
};

export function buildProfileMetadata(
  profile: ProfileSeoFields,
  options: ProfileMetadataOptions = {},
): Metadata {
  const { pageUrl, fallbackOgImage } = options;
  const displayName = profile.displayName ?? profile.username;
  const fallbackDescription =
    profile.bio ?? `${displayName}'s links, socials, and more — on Cladly.`;

  const title = profile.seoTitle?.trim() || `${displayName} — Cladly`;
  const description = profile.seoDescription?.trim() || fallbackDescription;

  const ogTitle = profile.ogTitle?.trim() || profile.seoTitle?.trim() || displayName;
  const ogDescription =
    profile.ogDescription?.trim() ||
    profile.seoDescription?.trim() ||
    fallbackDescription;
  const ogImage = profile.ogImageUrl?.trim() || fallbackOgImage || undefined;

  const twitterTitle =
    profile.twitterTitle?.trim() || ogTitle;
  const twitterDescription =
    profile.twitterDescription?.trim() || ogDescription;
  const twitterImage =
    profile.twitterImageUrl?.trim() || ogImage || undefined;

  const keywords = profile.seoKeywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  const metadata: Metadata = {
    // Bypass the root `%s | Cladly` template — profile titles are self-contained
    title: { absolute: title },
    description,
    keywords: keywords?.length ? keywords : undefined,
    robots: {
      index: !profile.seoRobotsNoIndex,
      follow: !profile.seoRobotsNoFollow,
    },
    alternates: profile.seoCanonicalUrl?.trim()
      ? { canonical: profile.seoCanonicalUrl.trim() }
      : pageUrl
        ? { canonical: pageUrl }
        : undefined,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: (profile.ogType?.trim() || "website") as "website",
      locale: profile.ogLocale?.trim() || "en_US",
      url: pageUrl,
      images: ogImage ? [{ url: ogImage, alt: ogTitle }] : undefined,
    },
    twitter: {
      card: (profile.twitterCard?.trim() ||
        "summary_large_image") as "summary" | "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
      images: twitterImage ? [twitterImage] : undefined,
      site: profile.twitterSite?.trim() || undefined,
    },
    icons: profile.faviconUrl?.trim()
      ? { icon: profile.faviconUrl.trim() }
      : undefined,
    other: profile.themeColor?.trim()
      ? { "theme-color": profile.themeColor.trim() }
      : undefined,
  };

  return metadata;
}
