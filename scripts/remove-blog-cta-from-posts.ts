import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "../generated/prisma/client";

function createPrisma() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

const BLOG_CTA_PATTERN = /\s*<BlogCta\s*(?:\/>|><\/BlogCta>)\s*/gi;

function stripBlogCta(content: string) {
  return content.replace(BLOG_CTA_PATTERN, "\n\n").trimEnd();
}

function containsBlogCta(content: string) {
  return /\s*<BlogCta\s*(?:\/>|><\/BlogCta>)\s*/i.test(content);
}

async function main() {
  const prisma = createPrisma();

  try {
    const posts = await prisma.blogPost.findMany({
      select: { id: true, slug: true, content: true },
    });

    let updated = 0;

    for (const post of posts) {
      if (!containsBlogCta(post.content)) {
        continue;
      }
      const content = stripBlogCta(post.content);

      await prisma.blogPost.update({
        where: { id: post.id },
        data: { content },
      });

      updated += 1;
      console.log(`Removed BlogCta from: ${post.slug}`);
    }

    console.log(`Done. Updated ${updated} of ${posts.length} post(s).`);
  } finally {
    await prisma.$disconnect();
  }
}

void main();
