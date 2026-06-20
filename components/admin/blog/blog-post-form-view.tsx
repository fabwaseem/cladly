"use client";

import Link from "next/link";
import { Sparkle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { BlogGenerateModal } from "@/components/admin/blog/blog-generate-modal";
import type { BlogGenerateApplyPayload } from "@/components/admin/blog/blog-generate-modal";
import { BlogMdxEditor } from "@/components/admin/blog/blog-mdx-editor";
import { BlogTaxonomyPicker } from "@/components/admin/blog/blog-taxonomy-picker";
import { useBlogImageUploads } from "@/components/admin/blog/use-blog-image-uploads";
import type { AdminBlogDetail } from "@/lib/admin/blog-types";
import { slugifyCategory } from "@/lib/blog/utils";
import {
  useAdminBlogCategories,
  useCreateAdminBlogPost,
  useDeleteAdminBlogPost,
  useUpdateAdminBlogPost,
  useAdminBlogTags,
} from "@/lib/hooks/use-admin-blog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

type BlogPostFormViewProps = {
  post?: AdminBlogDetail;
};

const defaultValues = {
  title: "",
  slug: "",
  description: "",
  content: "",
  categoryId: "",
  tagIds: [] as string[],
  author: "Cladly Team",
  featured: false,
  status: "draft" as const,
  publishedAt: "",
  ogImage: "",
};

export function BlogPostFormView({ post }: BlogPostFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(post);
  const createMutation = useCreateAdminBlogPost();
  const updateMutation = useUpdateAdminBlogPost(post?.id ?? "");
  const deleteMutation = useDeleteAdminBlogPost();
  const { data: categories = [] } = useAdminBlogCategories();
  const { data: allTags = [] } = useAdminBlogTags();

  const [title, setTitle] = useState(post?.title ?? defaultValues.title);
  const [slug, setSlug] = useState(post?.slug ?? defaultValues.slug);
  const [description, setDescription] = useState(
    post?.description ?? defaultValues.description,
  );
  const [content, setContent] = useState(post?.content ?? defaultValues.content);
  const [categoryId, setCategoryId] = useState(
    post?.categoryId ?? defaultValues.categoryId,
  );
  const [tagIds, setTagIds] = useState<string[]>(post?.tagIds ?? defaultValues.tagIds);
  const [author, setAuthor] = useState(post?.author ?? defaultValues.author);
  const [featured, setFeatured] = useState(post?.featured ?? defaultValues.featured);
  const [status, setStatus] = useState<"draft" | "published">(
    post?.status ?? defaultValues.status,
  );
  const [publishedAt, setPublishedAt] = useState(
    post?.publishedAt
      ? post.publishedAt.slice(0, 16)
      : defaultValues.publishedAt,
  );
  const [ogImage, setOgImage] = useState(post?.ogImage ?? defaultValues.ogImage);
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [generateOpen, setGenerateOpen] = useState(false);

  const { createUploadHandler, cleanupAfterSave, cleanupOnCancel } =
    useBlogImageUploads(post?.content ?? "", post?.ogImage);
  const uploadImage = useCallback(
    (file: File) => createUploadHandler(slug)(file),
    [createUploadHandler, slug],
  );

  const contentRef = useRef(content);
  const ogImageRef = useRef(ogImage);
  contentRef.current = content;
  ogImageRef.current = ogImage;

  useEffect(() => {
    return () => {
      void cleanupOnCancel(contentRef.current, ogImageRef.current || null);
    };
  }, [cleanupOnCancel]);

  useEffect(() => {
    if (!slugTouched && title) {
      setSlug(slugifyCategory(title));
    }
  }, [title, slugTouched]);

  function buildPayload() {
    return {
      title,
      slug,
      description,
      content,
      categoryId,
      tagIds,
      author,
      featured,
      status,
      publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
      ogImage: ogImage || null,
    };
  }

  async function handleSave(preview = false) {
    if (!categoryId) {
      toast.error("Select a category.");
      return;
    }

    try {
      const payload = buildPayload();
      const saved = isEditing
        ? await updateMutation.mutateAsync(payload)
        : await createMutation.mutateAsync(payload);

      await cleanupAfterSave(payload.content, payload.ogImage);

      toast.success(isEditing ? "Post updated." : "Post created.");

      if (preview && saved.status === "published") {
        window.open(`/blog/${saved.slug}`, "_blank", "noopener,noreferrer");
      }

      if (!isEditing) {
        router.push(`/admin/blog/${saved.id}`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save post.");
    }
  }

  async function handleDelete() {
    if (!post) return;
    if (!window.confirm("Delete this blog post permanently?")) return;

    try {
      await deleteMutation.mutateAsync(post.id);
      toast.success("Post deleted.");
      router.push("/admin/blog");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete post.");
    }
  }

  async function handleApplyGenerated(payload: BlogGenerateApplyPayload) {
    setTitle(payload.title);
    setSlug(payload.slug);
    setSlugTouched(true);
    setDescription(payload.description);
    setContent(payload.content);
    setCategoryId(payload.categoryId);
    setTagIds(payload.tagIds);
    setAuthor(payload.author);
    setFeatured(payload.featured);
    if (!isEditing) {
      setStatus("draft");
    }
    toast.success(
      isEditing
        ? "AI revision applied — review and save."
        : "Generated draft loaded — review and save.",
    );
  }

  const existingPostForAi = {
    title,
    slug,
    description,
    content,
    categoryName:
      categories.find((item) => item.id === categoryId)?.name ??
      post?.categoryName,
    tagNames: allTags
      .filter((tag) => tagIds.includes(tag.id))
      .map((tag) => tag.name),
    author,
    featured,
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="secondary" onClick={() => setGenerateOpen(true)}>
          <Sparkle className="size-4" weight="fill" />
          {isEditing ? "Rewrite with AI" : "Generate with AI"}
        </Button>
      </div>

      <BlogGenerateModal
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        onApply={handleApplyGenerated}
        existingPost={isEditing ? existingPostForAi : undefined}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-clad-ink" htmlFor="blog-title">
            Title
          </label>
          <Input
            id="blog-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-clad-ink" htmlFor="blog-slug">
            Slug
          </label>
          <Input
            id="blog-slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-clad-ink" htmlFor="blog-description">
          Description ({description.length}/160)
        </label>
        <Input
          id="blog-description"
          value={description}
          maxLength={160}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <BlogTaxonomyPicker
        categoryId={categoryId}
        tagIds={tagIds}
        onCategoryChange={setCategoryId}
        onTagIdsChange={setTagIds}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium text-clad-ink" htmlFor="blog-author">
            Author
          </label>
          <Input
            id="blog-author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-clad-ink" htmlFor="blog-status">
            Status
          </label>
          <Select
            id="blog-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "draft" | "published")
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-clad-ink" htmlFor="blog-published">
            Published at
          </label>
          <Input
            id="blog-published"
            type="datetime-local"
            value={publishedAt}
            onChange={(event) => setPublishedAt(event.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-clad-md border border-clad-border bg-clad-surface-2/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-clad-ink">Featured post</p>
          <p className="text-xs text-clad-ink-muted">
            Show prominently on the blog index.
          </p>
        </div>
        <Switch checked={featured} onCheckedChange={setFeatured} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-clad-ink" htmlFor="blog-og-image">
          OG image URL (optional)
        </label>
        <Input
          id="blog-og-image"
          value={ogImage}
          onChange={(event) => setOgImage(event.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-clad-ink" htmlFor="blog-content">
          MDX content
        </label>
        <BlogMdxEditor
          key={post?.id ?? "new"}
          value={content}
          onChange={setContent}
          onUploadImage={uploadImage}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void handleSave()} disabled={isSaving}>
          {isEditing ? "Save changes" : "Create post"}
        </Button>
        <Button
          variant="secondary"
          onClick={() => void handleSave(true)}
          disabled={isSaving}
        >
          Save & preview
        </Button>
        {post?.status === "published" && (
          <Button variant="ghost" asChild>
            <Link href={`/blog/${post.slug}`} target="_blank">
              View live
            </Link>
          </Button>
        )}
        {isEditing && (
          <Button
            variant="ghost"
            className="text-clad-error"
            onClick={() => void handleDelete()}
            disabled={deleteMutation.isPending}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}
