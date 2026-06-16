import type { AdminPlatformStatsDto, AdminStatsRange } from "@/lib/admin/types";
import type { AdminAiUsageRange, AdminAiUsageStatsDto } from "@/lib/admin/ai-usage-types";

export async function fetchAdminStats(
  range: AdminStatsRange = 30,
): Promise<AdminPlatformStatsDto> {
  const response = await fetch(`/api/admin/stats?range=${range}`);

  if (response.status === 403) {
    throw new Error("You do not have permission to view admin stats.");
  }

  if (!response.ok) {
    throw new Error("Unable to load admin stats.");
  }

  return response.json() as Promise<AdminPlatformStatsDto>;
}

export async function fetchAdminAiUsage(
  range: AdminAiUsageRange = 30,
): Promise<AdminAiUsageStatsDto> {
  const response = await fetch(`/api/admin/ai-usage?range=${range}`);

  if (response.status === 403) {
    throw new Error("You do not have permission to view AI usage.");
  }

  if (!response.ok) {
    throw new Error("Unable to load AI usage stats.");
  }

  return response.json() as Promise<AdminAiUsageStatsDto>;
}
