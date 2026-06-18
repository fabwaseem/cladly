import type { ProfileDto } from "@/lib/api/types";
import { getProfessionLabel } from "@/lib/professions";
import { PROFILE_TYPE_LABELS } from "@/lib/profile/types";
import { sanitizePublicUrl } from "@/lib/links/url";
import { absoluteUrl, siteConfig } from "@/lib/seo/site";
import { getSkinTokens } from "@/lib/skins/definitions";
import { getSkinMeta } from "@/lib/skins/registry";
import { resolveTokens } from "@/lib/skins/resolve-tokens";

import { serializeBlocksForSeo } from "./block-context";

function compactCurrentSeo(profile: ProfileDto) {
  const seo = {
    seoTitle: profile.seoTitle,
    seoDescription: profile.seoDescription,
    seoKeywords: profile.seoKeywords,
    seoCanonicalUrl: sanitizePublicUrl(profile.seoCanonicalUrl),
    seoRobotsNoIndex: profile.seoRobotsNoIndex,
    seoRobotsNoFollow: profile.seoRobotsNoFollow,
    ogTitle: profile.ogTitle,
    ogDescription: profile.ogDescription,
    ogType: profile.ogType,
    ogLocale: profile.ogLocale,
    twitterCard: profile.twitterCard,
    twitterTitle: profile.twitterTitle,
    twitterDescription: profile.twitterDescription,
    twitterSite: profile.twitterSite,
    themeColor: profile.themeColor,
  };

  return Object.fromEntries(
    Object.entries(seo).filter(([, value]) => {
      if (value === null || value === undefined || value === "") return false;
      if (typeof value === "boolean" && value === false) return false;
      return true;
    }),
  );
}

export function buildSeoGenerationContext(profile: ProfileDto) {
  const tokens = resolveTokens(
    getSkinTokens(profile.baseSkinId),
    profile.skinCustomization ?? undefined,
  );
  const skin = getSkinMeta(profile.baseSkinId);

  return {
    profileId: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    profession: getProfessionLabel(
      profile.profession,
      profile.professionOther,
    ),
    profileType: PROFILE_TYPE_LABELS[profile.profileType],
    skinId: profile.baseSkinId,
    skinName: skin.name,
    publicUrl: sanitizePublicUrl(absoluteUrl(`/${profile.username}`)),
    published: profile.published,
    hasAvatar: Boolean(profile.avatarUrl?.trim()),
    brandTagline: siteConfig.tagline,
    brandColors: {
      accent: tokens.colors.accent,
      canvas: tokens.colors.canvas,
      ink: tokens.colors.ink,
    },
    blocks: serializeBlocksForSeo(profile.blocks),
    currentSeo: compactCurrentSeo(profile),
  };
}

export type SeoGenerationContext = ReturnType<typeof buildSeoGenerationContext>;
