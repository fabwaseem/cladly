import type { AdminPlatformStatsDto, AdminStatsRange } from "@/lib/admin/types";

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
