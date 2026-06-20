import type {
  AdminBlogCategoryItem,
  AdminBlogTagItem,
} from "@/lib/admin/blog-types";
import type { BlogGenerationExistingPost } from "@/lib/admin/blog-generation-types";
import type {
  BlogGenerationSuggestion,
  BlogTopicSuggestion,
} from "@/lib/admin/blog-generation-types";
import { slugifyCategory, slugifyTag } from "@/lib/blog/utils";

import {
  createAdminBlogCategory,
  createAdminBlogTag,
} from "./admin-blog-client";

export class AdminBlogGenerateError extends Error {
  code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.name = "AdminBlogGenerateError";
    this.code = code;
  }
}

export async function generateAdminBlogPostClient(input: {
  topic?: string;
  instructions?: string;
  existingPost?: BlogGenerationExistingPost;
}): Promise<BlogGenerationSuggestion> {
  const response = await fetch("/api/admin/blog/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await response.json()) as {
    suggestion?: BlogGenerationSuggestion;
    error?: string;
    code?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new AdminBlogGenerateError(
      data.code ?? data.error ?? "generation_failed",
      data.message ?? data.error,
    );
  }

  if (!data.suggestion) {
    throw new AdminBlogGenerateError("generation_failed");
  }

  return data.suggestion;
}

export async function suggestAdminBlogTopicClient(input: {
  topic?: string;
  instructions?: string;
  existingPost?: BlogGenerationExistingPost;
}): Promise<BlogTopicSuggestion> {
  const response = await fetch("/api/admin/blog/suggest-topic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await response.json()) as {
    suggestion?: BlogTopicSuggestion;
    error?: string;
    code?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new AdminBlogGenerateError(
      data.code ?? data.error ?? "generation_failed",
      data.message ?? data.error,
    );
  }

  if (!data.suggestion) {
    throw new AdminBlogGenerateError("generation_failed");
  }

  return data.suggestion;
}

export function blogGenerateErrorMessage(code: string, detail?: string) {
  if (detail?.trim() && detail !== code) {
    return detail;
  }

  switch (code) {
    case "ai_not_configured":
      return "AI is not configured. Add OPENAI_API_KEY to enable generation.";
    case "invalid_json":
      return "The model returned invalid output. Try again with simpler instructions.";
    case "upstream_error":
      return "The AI provider failed. Try again in a moment.";
    case "empty_response":
      return "The model returned an empty response. Try again.";
    default:
      return "Blog generation failed. Try again.";
  }
}

export async function resolveBlogGenerationTaxonomy(
  suggestion: BlogGenerationSuggestion,
  categories: AdminBlogCategoryItem[],
  tags: AdminBlogTagItem[],
) {
  const categorySlug = slugifyCategory(suggestion.categoryName);
  let category =
    categories.find((item) => item.slug === categorySlug) ??
    categories.find(
      (item) =>
        item.name.toLowerCase() === suggestion.categoryName.toLowerCase(),
    );

  if (!category) {
    category = await createAdminBlogCategory(suggestion.categoryName);
  }

  const tagIds: string[] = [];
  for (const tagName of suggestion.tagNames) {
    const tagSlug = slugifyTag(tagName);
    let tag =
      tags.find((item) => item.slug === tagSlug) ??
      tags.find((item) => item.name.toLowerCase() === tagName.toLowerCase());

    if (!tag) {
      tag = await createAdminBlogTag(tagName);
      tags.push(tag);
    }

    tagIds.push(tag.id);
  }

  return {
    categoryId: category.id,
    tagIds,
  };
}
