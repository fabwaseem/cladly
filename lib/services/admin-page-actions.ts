import "server-only";

import { prisma } from "@/lib/prisma";
import {
  isUsernameTaken,
  profileWithBlocksInclude,
} from "@/lib/services/profile";

async function generateCloneUsername(base: string) {
  const normalized = base.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 24);

  for (let i = 0; i < 30; i += 1) {
    const suffix = i === 0 ? "copy" : `copy${i}`;
    const candidate = `${normalized}-${suffix}`.slice(0, 32);
    if (!(await isUsernameTaken(candidate))) {
      return candidate;
    }
  }

  throw new Error("Could not generate a unique username for the clone.");
}

export async function executeAdminPageAction(
  profileId: string,
  action: string,
) {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: profileWithBlocksInclude,
  });

  if (!profile) {
    throw new Error("Page not found.");
  }

  switch (action) {
    case "disable": {
      await prisma.profile.update({
        where: { id: profileId },
        data: {
          adminDisabled: true,
          adminDisabledAt: new Date(),
          published: false,
        },
      });
      return { disabled: true };
    }

    case "enable": {
      await prisma.profile.update({
        where: { id: profileId },
        data: {
          adminDisabled: false,
          adminDisabledAt: null,
        },
      });
      return { enabled: true };
    }

    case "feature": {
      await prisma.profile.update({
        where: { id: profileId },
        data: {
          featured: true,
          featuredAt: new Date(),
        },
      });
      return { featured: true };
    }

    case "unfeature": {
      await prisma.profile.update({
        where: { id: profileId },
        data: {
          featured: false,
          featuredAt: null,
        },
      });
      return { unfeatured: true };
    }

    case "clone": {
      const username = await generateCloneUsername(profile.username);

      const cloned = await prisma.$transaction(async (tx) => {
        const created = await tx.profile.create({
          data: {
            userId: profile.userId,
            username,
            displayName: profile.displayName
              ? `${profile.displayName} (Copy)`
              : null,
            profileType: profile.profileType,
            bio: profile.bio,
            profession: profile.profession,
            professionOther: profile.professionOther,
            skinId: profile.skinId,
            published: false,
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
          },
        });

        if (profile.blocks.length > 0) {
          await tx.block.createMany({
            data: profile.blocks.map((block) => ({
              profileId: created.id,
              type: block.type,
              config: block.config as object,
              position: block.position,
              enabled: block.enabled,
            })),
          });
        }

        const customizations = await tx.skinCustomization.findMany({
          where: { profileId: profile.id },
        });

        if (customizations.length > 0) {
          await tx.skinCustomization.createMany({
            data: customizations.map((item) => ({
              profileId: created.id,
              baseSkinId: item.baseSkinId,
              name: item.name,
              colors: item.colors as object | undefined,
              typography: item.typography as object | undefined,
              layout: item.layout as object | undefined,
              background: item.background as object | undefined,
              custom: item.custom as object | undefined,
              source: item.source,
              previewAccent: item.previewAccent,
            })),
          });
        }

        return created;
      });

      return { clonedProfileId: cloned.id, username: cloned.username };
    }

    case "delete": {
      await prisma.profile.delete({ where: { id: profileId } });
      return { deleted: true };
    }

    default:
      throw new Error("Unknown action.");
  }
}
