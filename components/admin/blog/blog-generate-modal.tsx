"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CircleNotch, Sparkle } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";

import type { BlogGenerationExistingPost } from "@/lib/admin/blog-generation-types";
import type { BlogGenerationSuggestion } from "@/lib/admin/blog-generation-types";
import {
  AdminBlogGenerateError,
  blogGenerateErrorMessage,
  generateAdminBlogPostClient,
  resolveBlogGenerationTaxonomy,
  suggestAdminBlogTopicClient,
} from "@/lib/api/admin-blog-generate-client";
import {
  useAdminBlogCategories,
  useAdminBlogTags,
} from "@/lib/hooks/use-admin-blog";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";

type BlogGenerateStep = "input" | "generating" | "preview";

export type BlogGenerateApplyPayload = BlogGenerationSuggestion & {
  categoryId: string;
  tagIds: string[];
};

type BlogGenerateModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (payload: BlogGenerateApplyPayload) => void | Promise<void>;
  existingPost?: BlogGenerationExistingPost;
};

export function BlogGenerateModal({
  open,
  onOpenChange,
  onApply,
  existingPost,
}: BlogGenerateModalProps) {
  const isRevision = Boolean(existingPost);
  const queryClient = useQueryClient();
  const { data: categories = [] } = useAdminBlogCategories();
  const { data: tags = [] } = useAdminBlogTags();

  const [step, setStep] = useState<BlogGenerateStep>("input");
  const [topic, setTopic] = useState("");
  const [instructions, setInstructions] = useState("");
  const [suggestion, setSuggestion] = useState<BlogGenerationSuggestion | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const resetState = useCallback(() => {
    setStep("input");
    setTopic(existingPost?.title ?? "");
    setInstructions("");
    setSuggestion(null);
    setError(null);
    setIsApplying(false);
    setIsSuggesting(false);
  }, [existingPost?.title]);

  useEffect(() => {
    if (!open) {
      resetState();
      return;
    }
    setTopic(existingPost?.title ?? "");
  }, [open, existingPost?.title, resetState]);

  async function runTopicSuggestion() {
    setIsSuggesting(true);
    setError(null);

    try {
      const result = await suggestAdminBlogTopicClient({
        topic: topic.trim() || undefined,
        instructions: instructions.trim() || undefined,
        existingPost,
      });
      setTopic(result.topic);
      setInstructions(result.instructions);
    } catch (err) {
      const code =
        err instanceof AdminBlogGenerateError
          ? err.code
          : "generation_failed";
      setError(
        blogGenerateErrorMessage(
          code,
          err instanceof AdminBlogGenerateError ? err.message : undefined,
        ),
      );
    } finally {
      setIsSuggesting(false);
    }
  }

  async function runGeneration() {
    if (!isRevision && !topic.trim()) {
      setError("Enter a topic for the post.");
      return;
    }

    if (isRevision && instructions.trim().length < 3) {
      setError("Add custom instructions describing what to change.");
      return;
    }

    setStep("generating");
    setError(null);

    try {
      const result = await generateAdminBlogPostClient({
        topic: topic.trim() || undefined,
        instructions: instructions.trim() || undefined,
        existingPost,
      });
      setSuggestion(result);
      setStep("preview");
    } catch (err) {
      const code =
        err instanceof AdminBlogGenerateError
          ? err.code
          : "generation_failed";
      setError(
        blogGenerateErrorMessage(
          code,
          err instanceof AdminBlogGenerateError ? err.message : undefined,
        ),
      );
      setStep("input");
    }
  }

  async function handleApply() {
    if (!suggestion || isApplying) return;

    setIsApplying(true);
    setError(null);

    try {
      const taxonomy = await resolveBlogGenerationTaxonomy(
        suggestion,
        categories,
        tags,
      );

      void queryClient.invalidateQueries({ queryKey: ["admin", "blog", "categories"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "blog", "tags"] });

      await onApply({
        ...suggestion,
        ...taxonomy,
      });
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not apply generated post.",
      );
    } finally {
      setIsApplying(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-2xl">
        <ModalHeader>
          <ModalTitle className="flex items-center gap-2">
            <Sparkle className="size-5 text-clad-accent" weight="fill" />
            {isRevision ? "Rewrite with AI" : "Generate blog post"}
          </ModalTitle>
          <ModalDescription>
            {isRevision
              ? "Sends the current post content plus your instructions. Other posts are included as a compact style corpus."
              : "AI uses a compact snapshot of existing posts for style and SEO — not full article bodies — to save tokens."}
          </ModalDescription>
        </ModalHeader>

        {step === "input" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-clad-ink-muted">
                {isRevision
                  ? "Describe changes, or let AI suggest a revision brief."
                  : "Enter a topic, or let AI suggest one based on existing posts."}
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isSuggesting}
                onClick={() => void runTopicSuggestion()}
              >
                {isSuggesting ? (
                  <CircleNotch className="size-4 animate-spin" />
                ) : (
                  <Sparkle className="size-4" weight="fill" />
                )}
                {isSuggesting ? "Suggesting…" : "Suggest with AI"}
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-clad-ink" htmlFor="blog-ai-topic">
                {isRevision ? "Revision angle (optional)" : "Topic"}
              </label>
              <input
                id="blog-ai-topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                disabled={isSuggesting}
                placeholder={
                  isRevision
                    ? "e.g. Expand the Instagram section and add a comparison table"
                    : "e.g. How to make your bio link stand out when you're starting from zero"
                }
                className="flex h-12 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
              />
            </div>

            <div className="space-y-2">
              <label
                className="text-sm font-medium text-clad-ink"
                htmlFor="blog-ai-instructions"
              >
                Custom instructions{isRevision ? "" : " (optional)"}
              </label>
              <textarea
                id="blog-ai-instructions"
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                disabled={isSuggesting}
                rows={5}
                placeholder={
                  isRevision
                    ? "What to change: tone, new sections, SEO keywords, shorten/expand, fix outdated advice..."
                    : "Tone, angle, target audience, sections to include, keywords, posts to link to..."
                }
                className="w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
              />
            </div>

            {isRevision && existingPost ? (
              <p className="text-xs text-clad-ink-muted">
                Current draft: {existingPost.content.length.toLocaleString()} characters
                · slug <span className="font-mono">{existingPost.slug}</span>
              </p>
            ) : null}

            {error ? (
              <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/10 px-3 py-2 text-sm text-clad-error">
                {error}
              </p>
            ) : null}
          </div>
        )}

        {step === "generating" && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <CircleNotch className="size-8 animate-spin text-clad-accent" />
            <p className="text-sm text-clad-ink-muted">
              {isRevision
                ? "Revising post from current content…"
                : "Writing draft from corpus + your topic…"}
            </p>
          </div>
        )}

        {step === "preview" && suggestion && (
          <div className="space-y-4">
            <div className="rounded-clad-md border border-clad-border bg-clad-surface-2 p-4">
              <h3 className="font-display text-lg font-bold text-clad-ink">
                {suggestion.title}
              </h3>
              <p className="mt-1 text-xs text-clad-ink-muted">/blog/{suggestion.slug}</p>
              <p className="mt-3 text-sm leading-relaxed text-clad-ink-muted">
                {suggestion.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-clad-ink-muted">
                <span className="rounded-full border border-clad-border px-2 py-1">
                  {suggestion.categoryName}
                </span>
                {suggestion.tagNames.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-clad-border px-2 py-1"
                  >
                    {tag}
                  </span>
                ))}
                <span className="rounded-full border border-clad-border px-2 py-1">
                  ~{suggestion.readingTime ?? "?"} min read
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-clad-ink">Content preview</p>
              <pre className="max-h-56 overflow-auto rounded-clad-md border border-clad-border bg-clad-surface-2 p-4 text-xs leading-relaxed text-clad-ink-muted whitespace-pre-wrap">
                {suggestion.content.slice(0, 2400)}
                {suggestion.content.length > 2400 ? "\n\n…" : ""}
              </pre>
            </div>

            {error ? (
              <p className="rounded-clad-md border border-clad-error/20 bg-clad-error/10 px-3 py-2 text-sm text-clad-error">
                {error}
              </p>
            ) : null}
          </div>
        )}

        <ModalFooter>
          {step === "input" && (
            <>
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => void runGeneration()}
                disabled={isSuggesting}
              >
                <Sparkle className="size-4" weight="fill" />
                {isRevision ? "Rewrite" : "Generate"}
              </Button>
            </>
          )}

          {step === "preview" && (
            <>
              <Button variant="secondary" onClick={() => setStep("input")}>
                Back
              </Button>
              <Button onClick={() => void handleApply()} disabled={isApplying}>
                {isApplying
                  ? "Applying…"
                  : isRevision
                    ? "Apply revision"
                    : "Use as draft"}
              </Button>
            </>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
