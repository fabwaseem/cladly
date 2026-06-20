import "dotenv/config";

import fs from "fs";
import path from "path";

import { PrismaPg } from "@prisma/adapter-pg";
import matter from "gray-matter";
import { Pool } from "pg";

import { PrismaClient } from "../generated/prisma/client";
import { calculateReadingTime } from "../lib/blog/reading-time";
import { slugifyCategory, slugifyTag } from "../lib/blog/utils";

function createPrisma() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

const prisma = createPrisma();
const CONTENT_DIR = path.join(process.cwd(), "content/blog");

type MdxFrontmatter = {
  title: string;
  slug: string;
  publishedAt: string;
  updatedAt: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  featured: boolean;
  readingTime?: number;
  ogImage?: string;
};

async function upsertCategory(name: string) {
  const slug = slugifyCategory(name);
  return prisma.blogCategory.upsert({
    where: { slug },
    create: { name, slug },
    update: { name },
  });
}

async function upsertTag(name: string) {
  const slug = slugifyTag(name);
  return prisma.blogTag.upsert({
    where: { slug },
    create: { name, slug },
    update: { name },
  });
}

async function main() {
  if (!fs.existsSync(CONTENT_DIR)) {
    console.error("No content/blog directory found.");
    process.exit(1);
  }

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  if (files.length === 0) {
    console.error("No MDX files found in content/blog.");
    process.exit(1);
  }

  const categoryCache = new Map<string, string>();
  const tagCache = new Map<string, string>();

  for (const file of files) {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const fm = data as MdxFrontmatter;

    if (!fm.slug || !fm.title || !fm.category) {
      console.warn(`Skipping invalid file: ${file}`);
      continue;
    }

    let categoryId = categoryCache.get(fm.category);
    if (!categoryId) {
      const category = await upsertCategory(fm.category);
      categoryId = category.id;
      categoryCache.set(fm.category, categoryId);
    }

    const tagIds: string[] = [];
    for (const tagName of fm.tags ?? []) {
      let tagId = tagCache.get(tagName);
      if (!tagId) {
        const tag = await upsertTag(tagName);
        tagId = tag.id;
        tagCache.set(tagName, tagId);
      }
      tagIds.push(tagId);
    }

    const publishedAt = new Date(fm.publishedAt);
    const updatedAt = new Date(fm.updatedAt);
    const readingTime = fm.readingTime ?? calculateReadingTime(content);

    const post = await prisma.blogPost.upsert({
      where: { slug: fm.slug },
      create: {
        slug: fm.slug,
        title: fm.title,
        description: fm.description.slice(0, 160),
        content,
        categoryId,
        author: fm.author,
        featured: Boolean(fm.featured),
        status: "published",
        readingTime,
        ogImage: fm.ogImage ?? null,
        publishedAt,
        createdAt: publishedAt,
        updatedAt,
      },
      update: {
        title: fm.title,
        description: fm.description.slice(0, 160),
        content,
        categoryId,
        author: fm.author,
        featured: Boolean(fm.featured),
        status: "published",
        readingTime,
        ogImage: fm.ogImage ?? null,
        publishedAt,
        updatedAt,
      },
    });

    await prisma.blogPostTag.deleteMany({ where: { postId: post.id } });
    if (tagIds.length > 0) {
      await prisma.blogPostTag.createMany({
        data: tagIds.map((tagId) => ({ postId: post.id, tagId })),
        skipDuplicates: true,
      });
    }

    console.log(`Migrated: ${fm.slug}`);
  }

  console.log(
    `\nDone. Categories: ${categoryCache.size}, Tags: ${tagCache.size}, Posts: ${files.length}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
