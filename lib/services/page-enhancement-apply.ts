import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { getBlockMeta } from "@/lib/blocks/registry";
import type { BlockType } from "@/lib/blocks/types";
import { prisma } from "@/lib/prisma";
import {
  normalizeEnhancementBlocks,
  pageEnhanceApplySchema,
} from "@/lib/page-enhancement/schema";
import { getProfileByIdForUser } from "@/lib/services/profile";

export async function applyPageEnhancement(
  profileId: string,
  userId: string,
  input: unknown,
) {
  const profile = await getProfileByIdForUser(profileId, userId);
  if (!profile) {
    return { ok: false as const, status: 404 as const, error: "Profile not found" };
  }

  const parsed = pageEnhanceApplySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400 as const,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  if (parsed.data.profileId !== profileId) {
    return { ok: false as const, status: 400 as const, error: "Invalid input" };
  }

  let blocks;
  try {
    ({ blocks } = normalizeEnhancementBlocks(parsed.data.blocks));
  } catch (error) {
    return {
      ok: false as const,
      status: 422 as const,
      error: error instanceof Error ? error.message : "Invalid blocks",
    };
  }

  const typeCounts = new Map<BlockType, number>();
  for (const block of blocks) {
    typeCounts.set(block.type, (typeCounts.get(block.type) ?? 0) + 1);
  }

  for (const [type, count] of typeCounts) {
    const meta = getBlockMeta(type);
    if (meta.maxPerProfile !== undefined && count > meta.maxPerProfile) {
      return {
        ok: false as const,
        status: 400 as const,
        error:
          meta.maxPerProfile === 1
            ? `You can only have one ${meta.name} block`
            : `Too many ${meta.name} blocks (${count}, max ${meta.maxPerProfile})`,
      };
    }
  }

  const { bio } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.block.deleteMany({ where: { profileId } });

    await tx.profile.update({
      where: { id: profileId },
      data: {
        ...(bio !== null ? { bio } : {}),
      },
    });

    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      await tx.block.create({
        data: {
          profileId,
          type: block.type,
          config: block.config as Prisma.InputJsonValue,
          position: index,
          enabled: true,
        },
      });
    }
  });

  return { ok: true as const };
}
