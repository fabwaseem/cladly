import type { LinkDto, ProfileDto } from "@/lib/api/types";
import type {
  CreateLinkInput,
  CreateProfileInput,
  UpdateLinkInput,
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

export function createLink(input: CreateLinkInput) {
  return request<{ link: LinkDto }>("/api/links", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateLink(id: string, input: UpdateLinkInput) {
  return request<{ link: LinkDto }>(`/api/links/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteLink(id: string) {
  return request<{ success: boolean }>(`/api/links/${id}`, {
    method: "DELETE",
  });
}

export function reorderLinks(ids: string[]) {
  return request<{ success: boolean }>("/api/links/reorder", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
}
