export type DashboardTab = "page" | "links" | "skin" | "settings";

export const dashboardNav: { id: DashboardTab; label: string }[] = [
  { id: "page", label: "Page" },
  { id: "links", label: "Links" },
  { id: "skin", label: "Skin" },
  { id: "settings", label: "Settings" },
];

export const dashboardRoutes: Record<DashboardTab, string> = {
  page: "/dashboard",
  links: "/dashboard/links",
  skin: "/dashboard/skin",
  settings: "/dashboard/settings",
};

export function getDashboardTabFromPath(pathname: string): DashboardTab {
  if (pathname.startsWith("/dashboard/links")) return "links";
  if (pathname.startsWith("/dashboard/skin")) return "skin";
  if (pathname.startsWith("/dashboard/settings")) return "settings";
  return "page";
}
