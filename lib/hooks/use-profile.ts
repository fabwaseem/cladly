"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createLink,
  createProfile,
  deleteLink,
  fetchProfile,
  reorderLinks,
  updateLink,
  updateProfile,
} from "@/lib/api/profile-client";
import type { UpdateLinkInput } from "@/lib/validations/profile";

export const PROFILE_QUERY_KEY = ["profile"] as const;

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: fetchProfile,
    select: (data) => data.profile,
  });
}

function useInvalidateProfile() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
}

export function useCreateProfile() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: createProfile,
    onSuccess: invalidate,
  });
}

export function useUpdateProfile() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: invalidate,
  });
}

export function useCreateLink() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: createLink,
    onSuccess: invalidate,
  });
}

export function useUpdateLink() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLinkInput }) =>
      updateLink(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteLink() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: deleteLink,
    onSuccess: invalidate,
  });
}

export function useReorderLinks() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: reorderLinks,
    onSuccess: invalidate,
  });
}
