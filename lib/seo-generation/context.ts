import type { ProfileDto } from "@/lib/api/types";
import { sanitizePublicUrl } from "@/lib/links/url";
import { buildPageEnhancementContext } from "@/lib/page-enhancement/context";
import { absoluteUrl } from "@/lib/seo/site";
import { getSkinTokens } from "@/lib/skins/definitions";
import { resolveTokens } from "@/lib/skins/resolve-tokens";

export function buildSeoGenerationContext(profile: ProfileDto) {
  const page = buildPageEnhancementContext(profile);
  const tokens = resolveTokens(
    getSkinTokens(profile.baseSkinId),
    profile.skinCustomization ?? undefined,
  );

  return {
    ...page,
    profileId: profile.id,
    publicUrl: sanitizePublicUrl(absoluteUrl(`/${profile.username}`)),
    published: profile.published,
    brandColors: {
      accent: tokens.colors.accent,
      canvas: tokens.colors.canvas,
      ink: tokens.colors.ink,
    },
    currentSeo: {
      seoTitle: profile.seoTitle,
      seoDescription: profile.seoDescription,
      seoKeywords: profile.seoKeywords,
      seoCanonicalUrl: sanitizePublicUrl(profile.seoCanonicalUrl),
      seoRobotsNoIndex: profile.seoRobotsNoIndex,
      seoRobotsNoFollow: profile.seoRobotsNoFollow,
      ogTitle: profile.ogTitle,
      ogDescription: profile.ogDescription,
      ogImageUrl: profile.ogImageUrl,
      ogType: profile.ogType,
      ogLocale: profile.ogLocale,
      twitterCard: profile.twitterCard,
      twitterTitle: profile.twitterTitle,
      twitterDescription: profile.twitterDescription,
      twitterImageUrl: profile.twitterImageUrl,
      twitterSite: profile.twitterSite,
      faviconUrl: profile.faviconUrl,
      themeColor: profile.themeColor,
    },
  };
}

export type SeoGenerationContext = ReturnType<typeof buildSeoGenerationContext>;
