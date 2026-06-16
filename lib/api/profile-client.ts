import type { BlockDto, ProfileDto, ProfileSummaryDto } from "@/lib/api/types";
import type { BlockingPublishedProfile } from "@/lib/api/types";
import {
  ACTIVE_PROFILE_STORAGE_KEY,
  activeProfileCookieValue,
  clearActiveProfileCookieValue,
} from "@/lib/profile/active-profile";
import type {
  CreateBlockInput,
  UpdateBlockInput,
} from "@/lib/validations/blocks";
import type {
  CreateProfileInput,
  UpdateProfileInput,
} from "@/lib/validations/profile";

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
    blockingProfiles?: BlockingPublishedProfile[];
  };

  if (!response.ok) {
    const err = new Error(data.error ?? "Something went wrong") as Error & {
      code?: string;
      blockingProfiles?: BlockingPublishedProfile[];
    };
    err.code = data.code;
    err.blockingProfiles = data.blockingProfiles;
    throw err;
  }

  return data;
}

function withProfileId(path: string, profileId: string) {
  const url = new URL(path, "http://local");
  url.searchParams.set("profileId", profileId);
  return `${url.pathname}${url.search}`;
}

export function fetchProfiles() {
  return request<{ profiles: ProfileSummaryDto[] }>("/api/profiles");
}

export function fetchProfileById(profileId: string) {
  return request<{ profile: ProfileDto }>(`/api/profiles/${profileId}`);
}

/** Active profile — persisted selection or oldest profile on the account. */
export async function fetchProfile() {
  const { profiles } = await fetchProfiles();
  if (profiles.length === 0) {
    return { profile: null };
  }

  const stored =
    typeof window !== "undefined"
      ? window.localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY)
      : null;
  const active =
    profiles.find((profile) => profile.id === stored) ?? profiles[0];

  return fetchProfileById(active.id);
}

export function setActiveProfileId(profileId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, profileId);
  document.cookie = activeProfileCookieValue(profileId);
}

export function clearActiveProfileId() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACTIVE_PROFILE_STORAGE_KEY);
  document.cookie = clearActiveProfileCookieValue();
}

export function createProfile(input: CreateProfileInput) {
  return request<{ profile: ProfileDto }>("/api/profiles", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateProfile(profileId: string, input: UpdateProfileInput) {
  return request<{ profile: ProfileDto }>(`/api/profiles/${profileId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function checkUsername(username: string, excludeProfileId?: string) {
  const params = new URLSearchParams({ username });
  if (excludeProfileId) {
    params.set("excludeProfileId", excludeProfileId);
  }

  return request<{ available: boolean; reason: string | null }>(
    `/api/profiles/username?${params.toString()}`,
  );
}

export function createBlock(profileId: string, input: CreateBlockInput) {
  return request<{ block: BlockDto }>(withProfileId("/api/blocks", profileId), {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBlock(id: string, input: UpdateBlockInput) {
  return request<{ block: BlockDto }>(`/api/blocks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteBlock(id: string) {
  return request<{ success: boolean }>(`/api/blocks/${id}`, {
    method: "DELETE",
  });
}

export function duplicateBlock(id: string) {
  return request<{ block: BlockDto }>(`/api/blocks/${id}/duplicate`, {
    method: "POST",
  });
}

export function reorderBlocks(profileId: string, ids: string[]) {
  return request<{ success: boolean }>(
    withProfileId("/api/blocks/reorder", profileId),
    {
      method: "POST",
      body: JSON.stringify({ ids }),
    },
  );
}
