import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BioClickTracker } from "@/components/bio/bio-click-tracker";
import { BioDisabled } from "@/components/bio/bio-disabled";
import { BioDraftBanner } from "@/components/bio/bio-draft-banner";
import { BioUnpublished } from "@/components/bio/bio-unpublished";
import { BioViewTracker } from "@/components/bio/bio-view-tracker";
import { resolveSkinComponent } from "@/components/skins/registry";
import { ProfileThemeShell } from "@/components/skins/profile-theme-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { createTrackingToken } from "@/lib/analytics/guard";
import { findFirstImageBlockUrl } from "@/lib/blocks/lcp-image";
import {
  deliverImageUrl,
  IMAGE_DELIVERY,
} from "@/lib/images/optimize-remote-image";
import { isAdminUser } from "@/lib/admin/require-admin";
import { bioLinksFromBlocks } from "@/lib/blocks/derive";
import { blockTrackedUrls, isBlockType, type BlockConfig } from "@/lib/blocks/types";
import { getSession } from "@/lib/auth-utils";
import { buildProfileMetadata } from "@/lib/seo/profile-metadata";
import { absoluteUrl } from "@/lib/seo/site";
import {
  getProfileByUsername,
  getPublishedProfile,
} from "@/lib/services/profile";
import { getActiveSkinCustomization } from "@/lib/services/skin-customization";
import { decodeSkinDraft } from "@/lib/skins/draft-url";
import { resolveBaseSkinId } from "@/lib/skins/custom-skin-id";
import { resolveProfileSkin } from "@/lib/skins/resolve-profile-skin";
import type { BioBlock, BioProfile } from "@/lib/skins/types";

type BioPageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ draft?: string }>;
};

export async function generateMetadata({
  params,
}: BioPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublishedProfile(username);

  if (!profile) {
    return {
      title: "Page not found",
      robots: { index: false, follow: false },
    };
  }

  return buildProfileMetadata(profile, {
    pageUrl: absoluteUrl(`/${profile.username}`),
    fallbackOgImage: `/api/og/${profile.username}`,
  });
}

export default async function BioPage({ params, searchParams }: BioPageProps) {
  const { username } = await params;
  const { draft: draftParam } = await searchParams;
  const profile = await getProfileByUsername(username);

  if (!profile) {
    notFound();
  }

  const session = await getSession();
  const isOwner = session?.user.id === profile.user.id;
  const isAdmin = isAdminUser(session?.user);

  if (profile.adminDisabled && !isAdmin) {
    return <BioDisabled isOwner={isOwner} />;
  }

  if (!profile.published && !isOwner) {
    return <BioUnpublished />;
  }

  const isDraftPreview = !profile.published && isOwner;

  const blocks = profile.blocks
    .filter((block) => isBlockType(block.type))
    .map(
      (block) =>
        ({
          id: block.id,
          type: block.type,
          config: block.config as BlockConfig,
        }) as BioBlock,
    );

  const draftCustomization = decodeSkinDraft(draftParam);
  const savedCustomization = await getActiveSkinCustomization(
    profile.id,
    profile.skinId,
  );
  const skinCustomization = draftCustomization
    ? {
        ...draftCustomization,
        id: "draft",
        baseSkinId: resolveBaseSkinId(profile.skinId, savedCustomization),
        name: "Draft",
      }
    : savedCustomization;
  const resolvedSkin = resolveProfileSkin(
    profile.skinId,
    skinCustomization,
    resolveBaseSkinId(profile.skinId, savedCustomization),
  );

  const bioProfile: BioProfile = {
    username: profile.username,
    displayName: profile.displayName ?? profile.username,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    skinId: profile.skinId,
    hideBranding: profile.hideBranding,
    skinCustomization,
    blocks,
    links: bioLinksFromBlocks(blocks),
  };

  const Skin = resolveSkinComponent(profile.skinId, resolvedSkin.baseSkinId);
  const trackingToken = isDraftPreview || profile.adminDisabled
    ? null
    : createTrackingToken(profile.username);
  const lcpImageUrl = findFirstImageBlockUrl(blocks);

  const pageUrl = absoluteUrl(`/${profile.username}`);
  const schemaType =
    profile.profileType === "business" ? "Organization" : "Person";
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    dateModified: profile.updatedAt.toISOString(),
    mainEntity: {
      "@type": schemaType,
      name: bioProfile.displayName,
      alternateName: profile.username,
      url: pageUrl,
      ...(profile.bio ? { description: profile.bio } : {}),
      ...(profile.profession ? { jobTitle: profile.profession } : {}),
      ...(bioProfile.links.length
        ? { sameAs: bioProfile.links.map((link) => link.url) }
        : {}),
    },
  };

  return (
    <>
      {lcpImageUrl ? (
        <link
          rel="preload"
          as="image"
          href={deliverImageUrl(lcpImageUrl, IMAGE_DELIVERY.hero)}
          fetchPriority="high"
        />
      ) : null}
      <ProfileThemeShell
        fontDisplay={resolvedSkin.tokens.typography.fontDisplay}
        fontBody={resolvedSkin.tokens.typography.fontBody}
      >
        {isDraftPreview ? <BioDraftBanner username={profile.username} /> : null}
        {trackingToken ? (
          <BioViewTracker username={profile.username} token={trackingToken} />
        ) : null}
        <JsonLd data={profilePageSchema} />
        <Skin profile={bioProfile} />
        {trackingToken ? (
          <BioClickTracker
            username={profile.username}
            token={trackingToken}
            urls={blocks.flatMap((block) =>
              blockTrackedUrls(block).map(({ url }) => ({ blockId: block.id, url })),
            )}
          />
        ) : null}
      </ProfileThemeShell>
    </>
  );
}
