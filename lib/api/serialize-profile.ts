import type { LinkDto, ProfileDto } from "@/lib/api/types";
import type { getProfileForUser } from "@/lib/services/profile";

type ProfileWithLinks = NonNullable<Awaited<ReturnType<typeof getProfileForUser>>>;

function serializeLink(link: ProfileWithLinks["links"][number]): LinkDto {
  return {
    id: link.id,
    profileId: link.profileId,
    platform: link.platform,
    title: link.title,
    url: link.url,
    position: link.position,
    enabled: link.enabled,
    createdAt: link.createdAt.toISOString(),
    updatedAt: link.updatedAt.toISOString(),
  };
}

export function serializeProfile(profile: ProfileWithLinks): ProfileDto {
  return {
    id: profile.id,
    userId: profile.userId,
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    profession: profile.profession,
    professionOther: profile.professionOther,
    skinId: profile.skinId,
    accentColor: profile.accentColor,
    fontId: profile.fontId,
    published: profile.published,
    views: profile.views,
    seoTitle: profile.seoTitle,
    seoDescription: profile.seoDescription,
    seoKeywords: profile.seoKeywords,
    seoCanonicalUrl: profile.seoCanonicalUrl,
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
    hideBranding: profile.hideBranding,
    collectEmails: profile.collectEmails,
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
    links: profile.links.map(serializeLink),
  };
}
