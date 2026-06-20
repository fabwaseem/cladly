import "server-only";

import { ZodError } from "zod";

import type {
  BlogGenerationExistingPost,
  BlogGenerationSuggestion,
} from "@/lib/admin/blog-generation-types";
import { blogGenerationAiResponseSchema } from "@/lib/admin/blog-generation-schemas";
import {
  buildBlogCorpusSnapshot,
  buildInternalLinkTargets,
  serializeCorpusToEmbeddingLines,
} from "@/lib/blog/ai-corpus";
import { sanitizeBlogInternalLinks } from "@/lib/blog/internal-links";
import { calculateReadingTime } from "@/lib/blog/reading-time";
import { blogPostInclude, publishedWhere } from "@/lib/blog/serialize";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/seo/site";

import {
  BLOG_GENERATION_SYSTEM_PROMPT,
  buildBlogGenerationUserMessage,
} from "./blog-generation-prompt";
import { AiGenerationError, AiNotConfiguredError } from "./openai";
import { runAdminAiChatCompletion } from "./run-admin-chat-completion";

export { AiGenerationError, AiNotConfiguredError };

function parseJsonContent(raw: string): unknown {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  const candidate =
    jsonStart >= 0 && jsonEnd > jsonStart
      ? cleaned.slice(jsonStart, jsonEnd + 1)
      : cleaned;

  try {
    return JSON.parse(candidate);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "JSON.parse failed";
    throw new AiGenerationError("invalid_json", message);
  }
}

async function buildBlogCorpusContext(excludeSlug?: string) {
  const [posts, categories, tags] = await Promise.all([
    prisma.blogPost.findMany({
      where: publishedWhere,
      include: blogPostInclude,
      orderBy: { publishedAt: "desc" },
    }),
    prisma.blogCategory.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.blogTag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  const snapshot = buildBlogCorpusSnapshot({
    site: siteConfig.url,
    categories: categories.map((category) => ({
      name: category.name,
      slug: category.slug,
      count: category._count.posts,
    })),
    tags: tags.map((tag) => ({
      name: tag.name,
      slug: tag.slug,
      count: tag._count.posts,
    })),
    posts: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      content: post.content,
      featured: post.featured,
      readingTime: post.readingTime,
      categoryName: post.category.name,
      tagNames: post.tags.map((entry) => entry.tag.name),
    })),
  });

  const allowedSlugs = new Set(snapshot.posts.map((post) => post.slug));

  return {
    corpusLines: serializeCorpusToEmbeddingLines(snapshot),
    linkTargets: buildInternalLinkTargets(snapshot.posts, excludeSlug),
    allowedSlugs,
    existingCategories: snapshot.categories.map((category) => category.name),
    existingTags: snapshot.tags.map((tag) => tag.name),
  };
}

export async function generateAdminBlogPost(input: {
  adminUserId: string;
  topic?: string;
  instructions?: string;
  existingPost?: BlogGenerationExistingPost;
}): Promise<BlogGenerationSuggestion> {
  const topic =
    input.topic?.trim() ||
    (input.existingPost ? input.existingPost.title : undefined);
  const { corpusLines, linkTargets, allowedSlugs, existingCategories, existingTags } =
    await buildBlogCorpusContext(input.existingPost?.slug);

  return runAdminAiChatCompletion({
    adminUserId: input.adminUserId,
    feature: "adminBlog",
    metadata: {
      topic,
      mode: input.existingPost ? "revise" : "create",
      hasInstructions: Boolean(input.instructions?.trim()),
      existingSlug: input.existingPost?.slug,
    },
    temperature: 0.75,
    maxCompletionTokens: 8192,
    messages: [
      { role: "system", content: BLOG_GENERATION_SYSTEM_PROMPT },
      {
        role: "user",
        content: buildBlogGenerationUserMessage({
          topic,
          instructions: input.instructions,
          corpusLines,
          linkTargets,
          existingCategories,
          existingTags,
          existingPost: input.existingPost,
        }),
      },
    ],
    parse: (content) => {
      let parsed: unknown;
      try {
        parsed = parseJsonContent(content);
      } catch (error) {
        if (error instanceof AiGenerationError) throw error;
        throw new AiGenerationError("invalid_json", "Invalid JSON from model");
      }

      try {
        const validated = blogGenerationAiResponseSchema.parse(parsed);
        const sanitizedContent = sanitizeBlogInternalLinks(
          validated.content.trim(),
          allowedSlugs,
          { excludeSlug: input.existingPost?.slug ?? validated.slug },
        );

        return {
          title: validated.title,
          slug: validated.slug,
          description: validated.description.slice(0, 160),
          content: sanitizedContent,
          categoryName: validated.categoryName,
          tagNames: validated.tagNames,
          author: validated.author?.trim() || "Cladly Team",
          featured: validated.featured ?? false,
          readingTime:
            validated.readingTime ??
            calculateReadingTime(sanitizedContent),
        };
      } catch (error) {
        if (error instanceof ZodError) {
          throw new AiGenerationError("invalid_json", error.message);
        }
        throw error;
      }
    },
  });
}
