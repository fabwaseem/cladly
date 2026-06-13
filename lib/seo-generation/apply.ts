import { sanitizePublicUrl } from "@/lib/links/url";
import type { UpdateProfileInput } from "@/lib/validations/profile";

import type { SeoGenerationSuggestion } from "./types";

export function suggestionToProfileUpdate(
  suggestion: SeoGenerationSuggestion,
): UpdateProfileInput {
  return {
    seoTitle: suggestion.seoTitle,
    seoDescription: suggestion.seoDescription,
    seoKeywords: suggestion.seoKeywords,
    seoCanonicalUrl: sanitizePublicUrl(suggestion.seoCanonicalUrl),
    seoRobotsNoIndex: suggestion.seoRobotsNoIndex,
    seoRobotsNoFollow: suggestion.seoRobotsNoFollow,
    ogTitle: suggestion.ogTitle,
    ogDescription: suggestion.ogDescription,
    ogImageUrl: sanitizePublicUrl(suggestion.ogImageUrl),
    ogType: suggestion.ogType,
    ogLocale: suggestion.ogLocale,
    twitterCard: suggestion.twitterCard,
    twitterTitle: suggestion.twitterTitle,
    twitterDescription: suggestion.twitterDescription,
    twitterImageUrl: sanitizePublicUrl(suggestion.twitterImageUrl),
    twitterSite: suggestion.twitterSite,
    faviconUrl: sanitizePublicUrl(suggestion.faviconUrl),
    themeColor: suggestion.themeColor,
  };
}
