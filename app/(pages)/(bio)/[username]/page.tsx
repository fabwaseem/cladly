import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BioClickTracker } from "@/components/bio/bio-click-tracker";
import { BioViewTracker } from "@/components/bio/bio-view-tracker";
import { resolveSkinComponent } from "@/components/skins/registry";
import { ProfileThemeShell } from "@/components/skins/profile-theme-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { createTrackingToken } from "@/lib/analytics/guard";
import { bioLinksFromBlocks } from "@/lib/blocks/derive";
import { blockTrackedUrls, isBlockType, type BlockConfig } from "@/lib/blocks/types";
import { buildProfileMetadata } from "@/lib/seo/profile-metadata";
import { absoluteUrl } from "@/lib/seo/site";
import { getPublishedProfile } from "@/lib/services/profile";
import type { BioBlock, BioProfile } from "@/lib/skins/types";

type BioPageProps = {
  params: Promise<{ username: string }>;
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

export default async function BioPage({ params }: BioPageProps) {
  const { username } = await params;
  const profile = await getPublishedProfile(username);

  if (!profile) {
    notFound();
  }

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

  const bioProfile: BioProfile = {
    username: profile.username,
    displayName: profile.displayName ?? profile.username,
    bio: profile.bio,
    accentColor: profile.accentColor,
    skinId: profile.skinId,
    hideBranding: profile.hideBranding,
    fontId: profile.fontId,
    blocks,
    links: bioLinksFromBlocks(blocks),
  };

  const Skin = resolveSkinComponent(profile.skinId);
  const trackingToken = createTrackingToken(profile.username);

  const pageUrl = absoluteUrl(`/${profile.username}`);
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    dateModified: profile.updatedAt.toISOString(),
    mainEntity: {
      "@type": "Person",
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
    <ProfileThemeShell fontId={bioProfile.fontId}>
      <BioViewTracker username={profile.username} token={trackingToken} />
      <JsonLd data={profilePageSchema} />
      <Skin profile={bioProfile} />
      <BioClickTracker
        username={profile.username}
        token={trackingToken}
        urls={blocks.flatMap((block) =>
          blockTrackedUrls(block).map(({ url }) => ({ blockId: block.id, url })),
        )}
      />
    </ProfileThemeShell>
  );
}
