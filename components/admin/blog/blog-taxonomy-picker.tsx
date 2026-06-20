"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { AdminBlogCategoryItem, AdminBlogTagItem } from "@/lib/admin/blog-types";
import {
  useAdminBlogCategories,
  useAdminBlogTags,
  useCreateAdminBlogCategory,
  useCreateAdminBlogTag,
} from "@/lib/hooks/use-admin-blog";
import { cn } from "@/lib/utils";

type BlogTaxonomyPickerProps = {
  categoryId: string;
  tagIds: string[];
  onCategoryChange: (categoryId: string) => void;
  onTagIdsChange: (tagIds: string[]) => void;
};

export function BlogTaxonomyPicker({
  categoryId,
  tagIds,
  onCategoryChange,
  onTagIdsChange,
}: BlogTaxonomyPickerProps) {
  const categoriesQuery = useAdminBlogCategories();
  const tagsQuery = useAdminBlogTags();
  const createCategory = useCreateAdminBlogCategory();
  const createTag = useCreateAdminBlogTag();

  const [newCategory, setNewCategory] = useState("");
  const [newTag, setNewTag] = useState("");

  const categories = categoriesQuery.data ?? [];
  const tags = tagsQuery.data ?? [];

  async function handleAddCategory() {
    if (!newCategory.trim()) return;
    const category = await createCategory.mutateAsync(newCategory.trim());
    onCategoryChange(category.id);
    setNewCategory("");
  }

  async function handleAddTag() {
    if (!newTag.trim()) return;
    const tag = await createTag.mutateAsync(newTag.trim());
    if (!tagIds.includes(tag.id)) {
      onTagIdsChange([...tagIds, tag.id]);
    }
    setNewTag("");
  }

  function toggleTag(tag: AdminBlogTagItem) {
    if (tagIds.includes(tag.id)) {
      onTagIdsChange(tagIds.filter((id) => id !== tag.id));
      return;
    }
    onTagIdsChange([...tagIds, tag.id]);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium text-clad-ink" htmlFor="blog-category">
          Category
        </label>
        <Select
          id="blog-category"
          value={categoryId}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="">Select category</option>
          {categories.map((category: AdminBlogCategoryItem) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <Input
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="New category name"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => void handleAddCategory()}
            disabled={createCategory.isPending}
          >
            Add
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-clad-ink">Tags</p>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const selected = tagIds.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-clad-accent bg-clad-accent-subtle text-clad-accent"
                    : "border-clad-border bg-clad-surface text-clad-ink-muted hover:border-clad-accent/40",
                )}
              >
                {tag.name}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <Input
            value={newTag}
            onChange={(event) => setNewTag(event.target.value)}
            placeholder="New tag name"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => void handleAddTag()}
            disabled={createTag.isPending}
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
