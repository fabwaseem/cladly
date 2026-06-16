"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { BlockDto, ProfileDto } from "@/lib/api/types";
import {
  createBlock,
  createProfile,
  deleteBlock,
  duplicateBlock,
  fetchProfile,
  reorderBlocks,
  setActiveProfileId,
  updateBlock,
  updateProfile,
} from "@/lib/api/profile-client";
import type { UpdateBlockInput } from "@/lib/validations/blocks";
import type { UpdateProfileInput } from "@/lib/validations/profile";

export const PROFILE_QUERY_KEY = ["profile"] as const;

type ProfileQueryData = { profile: ProfileDto | null };

function useActiveProfileId() {
  const queryClient = useQueryClient();

  return () => {
    const current = queryClient.getQueryData<ProfileQueryData>(PROFILE_QUERY_KEY);
    const profileId = current?.profile?.id;

    if (!profileId) {
      throw new Error("No profile");
    }

    return profileId;
  };
}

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
    onSuccess: (data) => {
      if (data.profile?.id) {
        setActiveProfileId(data.profile.id);
      }
      invalidate();
    },
  });
}

export function useUpdateProfile() {
  const invalidate = useInvalidateProfile();
  const getProfileId = useActiveProfileId();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      updateProfile(getProfileId(), input),
    onSuccess: invalidate,
  });
}

export function useCreateBlock() {
  const invalidate = useInvalidateProfile();
  const getProfileId = useActiveProfileId();

  return useMutation({
    mutationFn: (input: Parameters<typeof createBlock>[1]) =>
      createBlock(getProfileId(), input),
    onSuccess: invalidate,
  });
}

export function useUpdateBlock() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateBlockInput }) =>
      updateBlock(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteBlock() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: deleteBlock,
    onSuccess: invalidate,
  });
}

export function useDuplicateBlock() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: duplicateBlock,
    onSuccess: invalidate,
  });
}

export function useReorderBlocks() {
  const queryClient = useQueryClient();
  const getProfileId = useActiveProfileId();

  return useMutation({
    mutationFn: (ids: string[]) => reorderBlocks(getProfileId(), ids),
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey: PROFILE_QUERY_KEY });

      const previous = queryClient.getQueryData<ProfileQueryData>(
        PROFILE_QUERY_KEY,
      );

      if (previous?.profile) {
        const blockMap = new Map(
          previous.profile.blocks.map((block) => [block.id, block]),
        );
        const reordered = ids
          .map((id, index) => {
            const block = blockMap.get(id);
            return block ? { ...block, position: index } : null;
          })
          .filter((block): block is BlockDto => block !== null);

        queryClient.setQueryData(PROFILE_QUERY_KEY, {
          profile: { ...previous.profile, blocks: reordered },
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
