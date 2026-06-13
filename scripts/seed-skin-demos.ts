/**
 * Seeds one published business demo profile per Cladly skin + the main @cladly showcase.
 * All profiles are owned by the target user with profileType: business.
 *
 * Usage:
 *   npx tsx scripts/seed-skin-demos.ts --userId=<your-user-id>
 *   npx tsx scripts/seed-skin-demos.ts --email=you@example.com
 *   npx tsx scripts/seed-skin-demos.ts --email=you@example.com --force
 *   npx tsx scripts/seed-skin-demos.ts --email=you@example.com --dry-run
 *
 * npm:
 *   npm run db:seed-skin-demos -- --email=you@example.com
 */
import "dotenv/config";

import { PrismaClient, type Prisma } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import {
  assertDemoCoverage,
  DEMO_PROFILE_SPECS,
  DEMO_USERNAMES,
  type DemoProfileSpec,
} from "./demo-profiles/specs";
import { isValidSkinId } from "../lib/skins/registry";

function createPrisma() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  const pool = new Pool({ connectionString: url });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

type SeedArgs = {
  userId: string;
  force: boolean;
  dryRun: boolean;
};

function parseArgs(argv: string[]): Omit<SeedArgs, "userId"> & {
  userId?: string;
  email?: string;
} {
  let userId: string | undefined;
  let email: string | undefined;
  let force = false;
  let dryRun = false;

  for (const arg of argv) {
    if (arg === "--force") {
      force = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg.startsWith("--userId=")) {
      userId = arg.slice("--userId=".length);
    } else if (arg.startsWith("--email=")) {
      email = arg.slice("--email=".length);
    } else if (!arg.startsWith("-")) {
      userId = arg;
    }
  }

  return { userId, email, force, dryRun };
}

async function resolveUserId(
  prisma: PrismaClient,
  userId?: string,
  email?: string,
): Promise<{ id: string; email: string; name: string }> {
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      throw new Error(`No user found for id: ${userId}`);
    }
    return user;
  }

  if (email) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      throw new Error(`No user found for email: ${email}`);
    }
    return user;
  }

  console.error(
    "Usage: npx tsx scripts/seed-skin-demos.ts --userId=<id> | --email=<email> [--force] [--dry-run]",
  );
  process.exit(1);
}

function heroImageUrl(spec: DemoProfileSpec): string | null {
  const imageBlock = spec.blocks.find((block) => block.type === "image");
  if (!imageBlock || imageBlock.type !== "image") return null;
  return imageBlock.config.url;
}

function validateSpecs(specs: DemoProfileSpec[]) {
  assertDemoCoverage();

  const usernames = new Set<string>();
  const skinIds = new Set<string>();

  for (const spec of specs) {
    if (usernames.has(spec.username)) {
      throw new Error(`Duplicate demo username: ${spec.username}`);
    }
    usernames.add(spec.username);

    if (!isValidSkinId(spec.skinId)) {
      throw new Error(`Invalid skinId for @${spec.username}: ${spec.skinId}`);
    }

    if (skinIds.has(spec.skinId) && spec.username !== "cladly") {
      throw new Error(`Duplicate skin demo for ${spec.skinId}`);
    }
    skinIds.add(spec.skinId);

    if (spec.profileType !== "business") {
      throw new Error(`@${spec.username} must be profileType business`);
    }

    if (spec.blocks.length === 0) {
      throw new Error(`@${spec.username} has no blocks`);
    }
  }
}

function profileWriteData(
  userId: string,
  spec: DemoProfileSpec,
): Prisma.ProfileCreateInput {
  const hero = heroImageUrl(spec);

  return {
    user: { connect: { id: userId } },
    username: spec.username,
    displayName: spec.displayName,
    profileType: spec.profileType,
    bio: spec.bio,
    profession: spec.profession,
    skinId: spec.skinId,
    published: true,
    seoTitle: spec.seoTitle,
    seoDescription: spec.seoDescription,
    seoKeywords: spec.seoKeywords,
    seoRobotsNoIndex: false,
    themeColor: spec.themeColor,
    ogTitle: spec.seoTitle,
    ogDescription: spec.seoDescription,
    ogImageUrl: hero,
    ogType: "website",
    twitterTitle: spec.seoTitle,
    twitterDescription: spec.seoDescription.slice(0, 200),
    twitterImageUrl: hero,
    hideBranding: false,
  };
}

function profileUpdateData(spec: DemoProfileSpec): Prisma.ProfileUpdateInput {
  const hero = heroImageUrl(spec);

  return {
    displayName: spec.displayName,
    profileType: spec.profileType,
    bio: spec.bio,
    profession: spec.profession,
    skinId: spec.skinId,
    published: true,
    seoTitle: spec.seoTitle,
    seoDescription: spec.seoDescription,
    seoKeywords: spec.seoKeywords,
    themeColor: spec.themeColor,
    ogTitle: spec.seoTitle,
    ogDescription: spec.seoDescription,
    ogImageUrl: hero,
    ogType: "website",
    twitterTitle: spec.seoTitle,
    twitterDescription: spec.seoDescription.slice(0, 200),
    twitterImageUrl: hero,
  };
}

type UpsertResult = {
  username: string;
  skinId: string;
  created: boolean;
  blocksSeeded: number;
  skippedBlocks: boolean;
};

const TX_OPTIONS = {
  maxWait: 15_000,
  timeout: 120_000,
} as const;

function shouldSeedBlocks(
  existing: { _count: { blocks: number } } | null,
  spec: DemoProfileSpec,
  force: boolean,
): boolean {
  if (force) return true;
  if (!existing) return true;
  return existing._count.blocks !== spec.blocks.length;
}

async function upsertDemoProfile(
  prisma: PrismaClient,
  userId: string,
  spec: DemoProfileSpec,
  force: boolean,
  dryRun: boolean,
): Promise<UpsertResult> {
  const existing = await prisma.profile.findUnique({
    where: { username: spec.username },
    select: { id: true, userId: true, _count: { select: { blocks: true } } },
  });

  if (existing && existing.userId !== userId) {
    throw new Error(
      `@${spec.username} already belongs to another user (${existing.userId}). ` +
        "Pick a different username or remove the conflicting profile first.",
    );
  }

  const shouldReplaceBlocks = shouldSeedBlocks(existing, spec, force);

  if (dryRun) {
    return {
      username: spec.username,
      skinId: spec.skinId,
      created: !existing,
      blocksSeeded: shouldReplaceBlocks ? spec.blocks.length : 0,
      skippedBlocks: !shouldReplaceBlocks,
    };
  }

  const profile = await prisma.$transaction(async (tx) => {
    const row = existing
      ? await tx.profile.update({
          where: { id: existing.id },
          data: profileUpdateData(spec),
        })
      : await tx.profile.create({
          data: profileWriteData(userId, spec),
        });

    if (shouldReplaceBlocks && existing && existing._count.blocks > 0) {
      await tx.block.deleteMany({ where: { profileId: row.id } });
    }

    if (shouldReplaceBlocks) {
      await tx.block.createMany({
        data: spec.blocks.map((block, position) => ({
          profileId: row.id,
          type: block.type,
          config: block.config as Prisma.InputJsonValue,
          position,
          enabled: true,
        })),
      });
    }

    return row;
  }, TX_OPTIONS);

  void profile;

  return {
    username: spec.username,
    skinId: spec.skinId,
    created: !existing,
    blocksSeeded: shouldReplaceBlocks ? spec.blocks.length : 0,
    skippedBlocks: !shouldReplaceBlocks,
  };
}

async function main() {
  const { userId: userIdArg, email, force, dryRun } = parseArgs(process.argv.slice(2));
  const prisma = createPrisma();

  try {
    validateSpecs(DEMO_PROFILE_SPECS);

    const user = await resolveUserId(prisma, userIdArg, email);

    console.log(
      `${dryRun ? "[dry-run] " : ""}Seeding ${DEMO_PROFILE_SPECS.length} business demo profiles`,
    );
    console.log(`  Account: ${user.name} <${user.email}>`);
    console.log(`  User id: ${user.id}`);
    if (force) {
      console.log("  --force: replacing blocks on all existing demo profiles");
    } else {
      console.log(
        "  Rerun-safe: skips profiles that already have full block sets; creates missing or incomplete ones",
      );
    }

    const results: UpsertResult[] = [];

    for (const spec of DEMO_PROFILE_SPECS) {
      const result = await upsertDemoProfile(
        prisma,
        user.id,
        spec,
        force,
        dryRun,
      );
      results.push(result);
    }

    const created = results.filter((r) => r.created).length;
    const seeded = results.filter((r) => !r.skippedBlocks).length;
    const skipped = results.filter((r) => r.skippedBlocks).length;

    console.log(
      `\nDone: ${created} created, ${seeded - created} updated with blocks, ${skipped} skipped (already complete)\n`,
    );
    for (const result of results) {
      const action = result.created ? "created" : "updated";
      const blocks = result.skippedBlocks
        ? "skipped — already complete (use --force to replace blocks)"
        : `${result.blocksSeeded} blocks seeded`;
      console.log(`  @${result.username} (${result.skinId}) — ${action}, ${blocks}`);
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    console.log("\nLive URLs:");
    for (const username of DEMO_USERNAMES) {
      console.log(`  ${appUrl.replace(/\/$/, "")}/${username}`);
    }

    if (dryRun) {
      console.log("\nDry run only — no database changes were made.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
