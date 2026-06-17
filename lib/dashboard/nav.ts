export type DashboardTab =
  | "mylink"
  | "audience"
  | "insight"
  | "billing"
  | "settings";

/** Tabs shown in the top app navigation. */
export const dashboardNav: { id: DashboardTab; label: string }[] = [
  { id: "mylink", label: "MyLink" },
  { id: "audience", label: "Audience" },
  { id: "insight", label: "Insight" },
  { id: "billing", label: "Billing" },
];

export function getDashboardNav(billingEnabled = true) {
  return billingEnabled
    ? dashboardNav
    : dashboardNav.filter((item) => item.id !== "billing");
}

export const dashboardRoutes: Record<DashboardTab, string> = {
  mylink: "/dashboard",
  audience: "/dashboard/audience",
  insight: "/dashboard/insight",
  billing: "/dashboard/billing",
  settings: "/dashboard/settings",
};

export const CLADLY_CREDITS_SECTION_ID = "cladly-credits";

export const cladlyCreditsBillingHref = `${dashboardRoutes.billing}#${CLADLY_CREDITS_SECTION_ID}`;

export function getDashboardTabFromPath(pathname: string): DashboardTab {
  if (pathname.startsWith("/dashboard/audience")) return "audience";
  if (pathname.startsWith("/dashboard/insight")) return "insight";
  if (pathname.startsWith("/dashboard/billing")) return "billing";
  if (pathname.startsWith("/dashboard/settings")) return "settings";
  return "mylink";
}
