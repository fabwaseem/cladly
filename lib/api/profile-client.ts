import type { BlockDto, ProfileDto } from "@/lib/api/types";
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
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Something went wrong");
  }

  return data;
}

export function fetchProfile() {
  return request<{ profile: ProfileDto | null }>("/api/profile");
}

export function createProfile(input: CreateProfileInput) {
  return request<{ profile: ProfileDto }>("/api/profile", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateProfile(input: UpdateProfileInput) {
  return request<{ profile: ProfileDto }>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function checkUsername(username: string) {
  return request<{ available: boolean; reason: string | null }>(
    `/api/profile/username?username=${encodeURIComponent(username)}`,
  );
}

export function createBlock(input: CreateBlockInput) {
  return request<{ block: BlockDto }>("/api/blocks", {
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

export function reorderBlocks(ids: string[]) {
  return request<{ success: boolean }>("/api/blocks/reorder", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
}
