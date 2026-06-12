/**
 * Seeds one published demo profile per Cladly skin + the main @cladly showcase page.
 *
 * Usage:
 *   npx tsx scripts/seed-skin-demos.ts --userId=<your-user-id>
 *   npx tsx scripts/seed-skin-demos.ts --userId=<id> --force   # replace blocks on existing demos
 *
 * npm:
 *   npm run db:seed-skin-demos -- --userId=<id>
 */
import "dotenv/config";

import { PrismaClient, type Prisma } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import {
  DEMO_PROFILE_SPECS,
  DEMO_USERNAMES,
  type DemoProfileSpec,
} from "./demo-profiles/specs";

function createPrisma() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  const pool = new Pool({ connectionString: url });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

function parseArgs(argv: string[]) {
  let userId: string | undefined;
  let force = false;

  for (const arg of argv) {
    if (arg === "--force") {
      force = true;
    } else if (arg.startsWith("--userId=")) {
      userId = arg.slice("--userId=".length);
    } else if (!arg.startsWith("-")) {
      userId = arg;
    }
  }

  if (!userId) {
    console.error("Usage: npx tsx scripts/seed-skin-demos.ts --userId=<user-id> [--force]");
    process.exit(1);
  }

  return { userId, force };
}

function heroImageUrl(spec: DemoProfileSpec): string | null {
  const imageBlock = spec.blocks.find((block) => block.type === "image");
  if (!imageBlock || imageBlock.type !== "image") return null;
  return imageBlock.config.url;
}

function profileData(userId: string, spec: DemoProfileSpec): Prisma.ProfileCreateInput {
  const hero = heroImageUrl(spec);
  return {
    user: { connect: { id: userId } },
    username: spec.username,
    displayName: spec.displayName,
    bio: spec.bio,
    profession: spec.profession,
    skinId: spec.skinId,
    accentColor: spec.accentColor,
    fontId: spec.fontId,
    published: true,
    seoTitle: spec.seoTitle,
    seoDescription: spec.seoDescription,
    themeColor: spec.themeColor,
    ogTitle: spec.seoTitle,
    ogDescription: spec.seoDescription,
    ogImageUrl: hero,
    twitterTitle: spec.seoTitle,
    twitterDescription: spec.seoDescription.slice(0, 200),
    hideBranding: false,
  };
}

async function upsertDemoProfile(
  prisma: PrismaClient,
  userId: string,
  spec: DemoProfileSpec,
  force: boolean,
) {
  const existing = await prisma.profile.findUnique({
    where: { username: spec.username },
    select: { id: true, userId: true, _count: { select: { blocks: true } } },
  });

  if (existing && existing.userId !== userId) {
    throw new Error(
      `@${spec.username} already belongs to another user (${existing.userId})`,
    );
  }

  const hero = heroImageUrl(spec);

  const profile = existing
    ? await prisma.profile.update({
        where: { id: existing.id },
        data: {
          displayName: spec.displayName,
          bio: spec.bio,
          profession: spec.profession,
          skinId: spec.skinId,
          accentColor: spec.accentColor,
          fontId: spec.fontId,
          published: true,
          seoTitle: spec.seoTitle,
          seoDescription: spec.seoDescription,
          themeColor: spec.themeColor,
          ogTitle: spec.seoTitle,
          ogDescription: spec.seoDescription,
          ogImageUrl: hero,
          twitterTitle: spec.seoTitle,
          twitterDescription: spec.seoDescription.slice(0, 200),
        },
      })
    : await prisma.profile.create({
        data: profileData(userId, spec),
      });

  const shouldReplaceBlocks =
    force || !existing || existing._count.blocks === 0;

  if (shouldReplaceBlocks && existing && existing._count.blocks > 0) {
    await prisma.block.deleteMany({ where: { profileId: profile.id } });
  }

  if (shouldReplaceBlocks) {
    await prisma.block.createMany({
      data: spec.blocks.map((block, position) => ({
        profileId: profile.id,
        type: block.type,
        config: block.config as Prisma.InputJsonValue,
        position,
        enabled: true,
      })),
    });
  }

  return {
    profile,
    created: !existing,
    blocksSeeded: shouldReplaceBlocks ? spec.blocks.length : 0,
    skippedBlocks: !shouldReplaceBlocks,
  };
}

async function main() {
  const { userId, force } = parseArgs(process.argv.slice(2));
  const prisma = createPrisma();

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      console.error(`No user found for id: ${userId}`);
      process.exit(1);
    }

    console.log(`Seeding ${DEMO_PROFILE_SPECS.length} demo profiles for ${user.email} (${user.id})`);
    if (force) {
      console.log("--force: replacing blocks on existing demo profiles");
    }

    const results: string[] = [];

    for (const spec of DEMO_PROFILE_SPECS) {
      const result = await upsertDemoProfile(prisma, userId, spec, force);
      const action = result.created ? "created" : "updated";
      const blocks = result.skippedBlocks
        ? "blocks kept (use --force to replace)"
        : `${result.blocksSeeded} blocks`;
      results.push(`  @${spec.username} (${spec.skinId}) — ${action}, ${blocks}`);
    }

    console.log("\nDone:\n" + results.join("\n"));
    console.log("\nLive URLs:");
    for (const username of DEMO_USERNAMES) {
      console.log(`  /${username}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
