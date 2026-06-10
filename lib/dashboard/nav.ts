export type DashboardTab =
  | "mylink"
  | "earn"
  | "audience"
  | "insight"
  | "billing"
  | "skin"
  | "settings";

/** Tabs shown in the top app navigation. */
export const dashboardNav: { id: DashboardTab; label: string }[] = [
  { id: "mylink", label: "MyLink" },
  { id: "earn", label: "Earn" },
  { id: "audience", label: "Audience" },
  { id: "insight", label: "Insight" },
  { id: "billing", label: "Billing" },
];

export const dashboardRoutes: Record<DashboardTab, string> = {
  mylink: "/dashboard",
  earn: "/dashboard/earn",
  audience: "/dashboard/audience",
  insight: "/dashboard/insight",
  billing: "/dashboard/billing",
  skin: "/dashboard/skin",
  settings: "/dashboard/settings",
};

export function getDashboardTabFromPath(pathname: string): DashboardTab {
  if (pathname.startsWith("/dashboard/earn")) return "earn";
  if (pathname.startsWith("/dashboard/audience")) return "audience";
  if (pathname.startsWith("/dashboard/insight")) return "insight";
  if (pathname.startsWith("/dashboard/billing")) return "billing";
  if (pathname.startsWith("/dashboard/skin")) return "skin";
  if (pathname.startsWith("/dashboard/settings")) return "settings";
  return "mylink";
}
