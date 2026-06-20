"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { AdminBlogCreateInput, AdminBlogUpdateInput } from "@/lib/admin/blog-types";
import {
  createAdminBlogCategory,
  createAdminBlogPost,
  createAdminBlogTag,
  deleteAdminBlogPost,
  fetchAdminBlogCategories,
  fetchAdminBlogPost,
  fetchAdminBlogPosts,
  fetchAdminBlogTags,
  updateAdminBlogPost,
  type AdminBlogQuery,
} from "@/lib/api/admin-blog-client";

export const ADMIN_BLOG_QUERY_KEY = ["admin", "blog"] as const;

export function useAdminBlogPosts(query: AdminBlogQuery) {
  return useQuery({
    queryKey: [...ADMIN_BLOG_QUERY_KEY, query],
    queryFn: () => fetchAdminBlogPosts(query),
    staleTime: 30_000,
  });
}

export function useAdminBlogPost(id: string) {
  return useQuery({
    queryKey: ["admin", "blog", id],
    queryFn: () => fetchAdminBlogPost(id),
    staleTime: 30_000,
    enabled: Boolean(id),
  });
}

export function useAdminBlogCategories() {
  return useQuery({
    queryKey: ["admin", "blog", "categories"],
    queryFn: fetchAdminBlogCategories,
    staleTime: 60_000,
  });
}

export function useAdminBlogTags() {
  return useQuery({
    queryKey: ["admin", "blog", "tags"],
    queryFn: fetchAdminBlogTags,
    staleTime: 60_000,
  });
}

export function useCreateAdminBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdminBlogCreateInput) => createAdminBlogPost(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_BLOG_QUERY_KEY });
    },
  });
}

export function useUpdateAdminBlogPost(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdminBlogUpdateInput) => updateAdminBlogPost(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_BLOG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "blog", id] });
    },
  });
}

export function useDeleteAdminBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminBlogPost,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_BLOG_QUERY_KEY });
    },
  });
}

export function useCreateAdminBlogCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminBlogCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "blog", "categories"] });
    },
  });
}

export function useCreateAdminBlogTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminBlogTag,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "blog", "tags"] });
    },
  });
}
