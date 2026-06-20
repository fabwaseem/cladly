export type BlogGenerationSuggestion = {
  title: string;
  slug: string;
  description: string;
  content: string;
  categoryName: string;
  tagNames: string[];
  author: string;
  featured: boolean;
  readingTime: number | null;
};

export type BlogGenerationExistingPost = {
  title: string;
  slug: string;
  description: string;
  content: string;
  categoryName?: string;
  tagNames?: string[];
  author?: string;
  featured?: boolean;
};

export type BlogGenerationRequest = {
  topic?: string;
  instructions?: string;
  existingPost?: BlogGenerationExistingPost;
};

export type BlogTopicSuggestion = {
  topic: string;
  instructions: string;
};
