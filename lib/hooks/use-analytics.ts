"use client";

import { useQuery } from "@tanstack/react-query";

import type { AudienceDto, InsightsDto } from "@/lib/analytics/types";
import { useProfile } from "@/lib/hooks/use-profile";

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
  const { data: profile } = useProfile();

  return useQuery({
    queryKey: ["insights", profile?.id, days],
    queryFn: () =>
      request<{ insights: InsightsDto }>(
        `/api/analytics?days=${days}&profileId=${encodeURIComponent(profile!.id)}`,
      ),
    select: (data) => data.insights,
    enabled: Boolean(profile?.id),
    staleTime: 60 * 1000,
  });
}

export function useAudience() {
  const { data: profile } = useProfile();

  return useQuery({
    queryKey: ["audience", profile?.id],
    queryFn: () =>
      request<{ audience: AudienceDto }>(
        `/api/audience?profileId=${encodeURIComponent(profile!.id)}`,
      ),
    select: (data) => data.audience,
    enabled: Boolean(profile?.id),
    staleTime: 60 * 1000,
  });
}
