/**
 * Integration tests for profile access guards (owner or admin only).
 * Mirrors lib/api/profile-access.ts without importing server-only modules.
 * Run: npx tsx scripts/test-profile-access-guards.ts
 */
import "dotenv/config";

import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

function createPrisma() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  const pool = new Pool({ connectionString: url });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

const prisma = createPrisma();

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

async function isVerifiedAdmin(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, status: true },
  });
  return Boolean(user && user.status === "active" && user.role === "admin");
}

async function canAccessUserProfile(
  accessorUserId: string,
  profileOwnerUserId: string,
) {
  if (accessorUserId === profileOwnerUserId) return true;
  return isVerifiedAdmin(accessorUserId);
}

async function getAccessibleProfile(profileId: string, accessorUserId: string) {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { id: true, userId: true },
  });
  if (!profile) return null;
  if (!(await canAccessUserProfile(accessorUserId, profile.userId))) {
    return null;
  }
  return profile;
}

async function findAccessibleBlock(blockId: string, accessorUserId: string) {
  const block = await prisma.block.findFirst({
    where: { id: blockId },
    select: {
      id: true,
      profile: { select: { userId: true } },
    },
  });
  if (!block) return null;
  if (!(await canAccessUserProfile(accessorUserId, block.profile.userId))) {
    return null;
  }
  return block;
}

async function main() {
  const profileRows = await prisma.profile.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      userId: true,
      blocks: { take: 1, select: { id: true } },
    },
  });

  const nonAdminUsers = await prisma.user.findMany({
    where: { role: { not: "admin" } },
    take: 2,
    select: { id: true },
  });

  if (nonAdminUsers.length < 2) {
    console.log("SKIP: need at least 2 non-admin users for IDOR tests.");
    return;
  }

  const [userA, userB] = nonAdminUsers;
  const ownedByA = profileRows.find((row) => row.userId === userA.id);
  const ownedByB = profileRows.find((row) => row.userId === userB.id);

  if (!ownedByA || !ownedByB) {
    console.log(
      "SKIP: need at least one profile each for two non-admin users.",
    );
    return;
  }

  const profileA = ownedByA;
  const profileB = ownedByB;
  const admin = await prisma.user.findFirst({
    where: { role: "admin" },
    select: { id: true },
  });

  assert(
    !(await canAccessUserProfile(userA.id, userB.id)),
    "Non-admin user A must not access profile owned by user B",
  );

  assert(
    (await getAccessibleProfile(profileB.id, userA.id)) === null,
    "User A must not fetch user B profile",
  );

  assert(
    (await getAccessibleProfile(profileA.id, userA.id)) !== null,
    "Owner must fetch own profile",
  );

  if (profileB.blocks[0]) {
    assert(
      (await findAccessibleBlock(profileB.blocks[0].id, userA.id)) === null,
      "User A must not access user B block",
    );
    assert(
      (await findAccessibleBlock(profileB.blocks[0].id, userB.id)) !== null,
      "Owner must access own block",
    );
  }

  if (admin && admin.id !== userB.id) {
    assert(
      await canAccessUserProfile(admin.id, userB.id),
      "Admin must access any user profile",
    );
    assert(
      (await getAccessibleProfile(profileB.id, admin.id)) !== null,
      "Admin must fetch another user profile by id",
    );
  } else {
    console.log("SKIP: no admin user in DB for admin bypass tests.");
  }

  console.log("OK: profile access guard integration tests passed.");
}

main()
  .catch((error) => {
    console.error("Profile access guard tests failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
