"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { LinkDto, ProfileDto } from "@/lib/api/types";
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

export function useProfile(options?: { initialData?: ProfileDto | null }) {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: fetchProfile,
    select: (data) => data.profile,
    initialData:
      options?.initialData !== undefined
        ? { profile: options.initialData }
        : undefined,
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reorderLinks,
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey: PROFILE_QUERY_KEY });

      const previous = queryClient.getQueryData<{ profile: ProfileDto | null }>(
        PROFILE_QUERY_KEY,
      );

      if (previous?.profile) {
        const linkMap = new Map(previous.profile.links.map((link) => [link.id, link]));
        const reordered = ids
          .map((id, index) => {
            const link = linkMap.get(id);
            return link ? { ...link, position: index } : null;
          })
          .filter((link): link is LinkDto => link !== null);

        queryClient.setQueryData(PROFILE_QUERY_KEY, {
          profile: { ...previous.profile, links: reordered },
        });
      }

      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) {
        queryClient.setQueryData(PROFILE_QUERY_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}
