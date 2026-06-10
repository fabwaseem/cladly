export type DashboardTab = "page" | "links" | "skin" | "settings";

export type MockLink = {
  id: string;
  title: string;
  url: string;
  clicks: number;
  enabled: boolean;
};

export type MockSkin = {
  id: string;
  name: string;
  profession: string;
  tagline: string;
  accent: string;
};

export const mockProfile = {
  username: "alex",
  displayName: "Alex Rivera",
  bio: "Product designer building calm digital experiences.",
  skinId: "skin.atelier",
  skinName: "Atelier",
  profession: "Designer",
  published: true,
  url: "cladly.bio/alex",
  accentColor: "#5B4FE8",
};

export const mockLinks: MockLink[] = [
  {
    id: "1",
    title: "Portfolio",
    url: "alexrivera.design",
    clicks: 128,
    enabled: true,
  },
  {
    id: "2",
    title: "Dribbble",
    url: "dribbble.com/alex",
    clicks: 54,
    enabled: true,
  },
  {
    id: "3",
    title: "Book a call",
    url: "cal.com/alex",
    clicks: 31,
    enabled: true,
  },
  {
    id: "4",
    title: "Resume PDF",
    url: "alex.dev/resume",
    clicks: 12,
    enabled: false,
  },
];

export const mockSkins: MockSkin[] = [
  {
    id: "skin.atelier",
    name: "Atelier",
    profession: "Designer",
    tagline: "Your portfolio, one tap away.",
    accent: "from-amber-500/25 to-stone-400/15",
  },
  {
    id: "skin.terminal",
    name: "Terminal",
    profession: "Developer",
    tagline: "Ship links like you ship code.",
    accent: "from-emerald-500/25 to-slate-700/30",
  },
  {
    id: "skin.encore",
    name: "Encore",
    profession: "Musician",
    tagline: "One link for every stage.",
    accent: "from-rose-500/25 to-neutral-800/30",
  },
  {
    id: "skin.rounds",
    name: "Rounds",
    profession: "Doctor",
    tagline: "Trust-first. Booking-ready.",
    accent: "from-blue-600/25 to-slate-200/20",
  },
];

export const mockStats = {
  views: 1247,
  clicks: 213,
  ctr: "17.1%",
};

export const dashboardNav: {
  id: DashboardTab;
  label: string;
}[] = [
  { id: "page", label: "Page" },
  { id: "links", label: "Links" },
  { id: "skin", label: "Skin" },
  { id: "settings", label: "Settings" },
];
