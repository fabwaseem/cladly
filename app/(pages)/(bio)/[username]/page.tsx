import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";

import { resolveSkinComponent } from "@/components/skins/registry";
import { getRequestContext } from "@/lib/request";
import { getPublishedProfile } from "@/lib/services/profile";
import { recordProfileView } from "@/lib/services/views";
import type { BioProfile } from "@/lib/skins/types";

type BioPageProps = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({ params }: BioPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublishedProfile(username);

  if (!profile) {
    return { title: "Page not found — Cladly" };
  }

  const displayName = profile.displayName ?? profile.username;

  return {
    title: `${displayName} — Cladly`,
    description: profile.bio ?? `${displayName}'s links on Cladly.`,
    openGraph: {
      title: displayName,
      description: profile.bio ?? `${displayName}'s links on Cladly.`,
    },
  };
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
    links: profile.links.map((link) => ({
      id: link.id,
      platform: link.platform,
      title: link.title,
      url: link.url,
    })),
  };

  const Skin = resolveSkinComponent(profile.skinId);

  return <Skin profile={bioProfile} />;
}
