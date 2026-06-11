"use client";

import { useQuery } from "@tanstack/react-query";

import type { AudienceDto, InsightsDto } from "@/lib/analytics/types";

async function request<T>(input: string): Promise<T> {
  const response = await fetch(input);
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error ?? "Something went wrong");
  }

  return data;
}

export function useInsights(days: number) {
  return useQuery({
    queryKey: ["insights", days],
    queryFn: () =>
      request<{ insights: InsightsDto }>(`/api/analytics?days=${days}`),
    select: (data) => data.insights,
    staleTime: 60 * 1000,
  });
}

export function useAudience() {
  return useQuery({
    queryKey: ["audience"],
    queryFn: () => request<{ audience: AudienceDto }>("/api/audience"),
    select: (data) => data.audience,
    staleTime: 60 * 1000,
  });
}
