import "server-only";

import { ZodError } from "zod";

import type { BlogGenerationExistingPost } from "@/lib/admin/blog-generation-types";
import { blogTopicSuggestionResponseSchema } from "@/lib/admin/blog-generation-schemas";
import { blogPostInclude } from "@/lib/blog/serialize";
import { prisma } from "@/lib/prisma";

import {
  BLOG_TOPIC_SUGGESTION_SYSTEM_PROMPT,
  buildBlogTopicSuggestionUserMessage,
  buildExistingPostsIndex,
} from "./blog-topic-suggestion-prompt";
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

async function buildTopicSuggestionContext(excludeSlug?: string) {
  const [posts, categories, tags] = await Promise.all([
    prisma.blogPost.findMany({
      include: blogPostInclude,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.blogTag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return {
    existingPostsIndex: buildExistingPostsIndex(
      posts.map((post) => ({
        slug: post.slug,
        title: post.title,
        description: post.description,
        categoryName: post.category.name,
        status: post.status,
      })),
      excludeSlug,
    ),
    categories: categories.map((category) => category.name),
    tags: tags.map((tag) => tag.name),
  };
}

export type BlogTopicSuggestion = {
  topic: string;
  instructions: string;
};

export async function suggestAdminBlogTopic(input: {
  adminUserId: string;
  topicDraft?: string;
  instructionsDraft?: string;
  existingPost?: BlogGenerationExistingPost;
}): Promise<BlogTopicSuggestion> {
  const context = await buildTopicSuggestionContext(input.existingPost?.slug);

  return runAdminAiChatCompletion({
    adminUserId: input.adminUserId,
    feature: "adminBlogTopicSuggest",
    metadata: {
      mode: input.existingPost ? "revise" : "create",
      hasTopicDraft: Boolean(input.topicDraft?.trim()),
      hasInstructionsDraft: Boolean(input.instructionsDraft?.trim()),
    },
    temperature: 0.85,
    maxCompletionTokens: 1200,
    messages: [
      { role: "system", content: BLOG_TOPIC_SUGGESTION_SYSTEM_PROMPT },
      {
        role: "user",
        content: buildBlogTopicSuggestionUserMessage({
          ...context,
          topicDraft: input.topicDraft,
          instructionsDraft: input.instructionsDraft,
          existingPost: input.existingPost
            ? {
                title: input.existingPost.title,
                slug: input.existingPost.slug,
                description: input.existingPost.description,
                categoryName: input.existingPost.categoryName,
              }
            : undefined,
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
        return blogTopicSuggestionResponseSchema.parse(parsed);
      } catch (error) {
        if (error instanceof ZodError) {
          throw new AiGenerationError("invalid_json", error.message);
        }
        throw error;
      }
    },
  });
}
