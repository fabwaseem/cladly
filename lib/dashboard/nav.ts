export type DashboardTab = "page" | "links" | "skin" | "settings";

export const dashboardNav: { id: DashboardTab; label: string }[] = [
  { id: "page", label: "Page" },
  { id: "links", label: "Links" },
  { id: "skin", label: "Skin" },
  { id: "settings", label: "Settings" },
];
