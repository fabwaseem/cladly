import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";

import { BioClickTracker } from "@/components/bio/bio-click-tracker";
import { BioSubscribeWidget } from "@/components/bio/bio-subscribe-widget";
import { resolveSkinComponent } from "@/components/skins/registry";
import { ProfileThemeShell } from "@/components/skins/profile-theme-shell";
import { getRequestContext } from "@/lib/request";
import { buildProfileMetadata } from "@/lib/seo/profile-metadata";
import { getPublishedProfile } from "@/lib/services/profile";
import { recordProfileView } from "@/lib/services/views";
import type { BioProfile } from "@/lib/skins/types";

type BioPageProps = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({
  params,
}: BioPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublishedProfile(username);

  if (!profile) {
    return { title: "Page not found — Cladly" };
  }

  return buildProfileMetadata(profile);
}

export default async function BioPage({ params }: BioPageProps) {
  const { username } = await params;
  const profile = await getPublishedProfile(username);

  if (!profile) {
    notFound();
  }

  const request = await getRequestContext();

  after(async () => {
    await recordProfileView(profile.id, profile.user.lastLoginIp, request);
  });

  const bioProfile: BioProfile = {
    username: profile.username,
    displayName: profile.displayName ?? profile.username,
    bio: profile.bio,
    accentColor: profile.accentColor,
    skinId: profile.skinId,
    hideBranding: profile.hideBranding,
    fontId: profile.fontId,
    links: profile.links.map((link) => ({
      id: link.id,
      platform: link.platform,
      title: link.title,
      url: link.url,
    })),
  };

  const Skin = resolveSkinComponent(profile.skinId);

  return (
    <ProfileThemeShell fontId={bioProfile.fontId}>
      <Skin profile={bioProfile} />
      <BioClickTracker
        links={bioProfile.links.map(({ id, url }) => ({ id, url }))}
      />
      {profile.collectEmails ? (
        <BioSubscribeWidget
          username={profile.username}
          accentColor={profile.accentColor}
        />
      ) : null}
    </ProfileThemeShell>
  );
}
