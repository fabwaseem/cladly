export type TrendStat = {
  value: number;
  /** Percent change vs. previous period; null when no baseline. */
  change: number | null;
};

export type DailyPoint = {
  /** ISO date (yyyy-mm-dd, UTC). */
  date: string;
  views: number;
  clicks: number;
};

export type ShareItem = {
  label: string;
  count: number;
  share: number;
};

export type CountryItem = {
  /** ISO 3166-1 alpha-2 code, or null for unknown. */
  code: string | null;
  count: number;
  share: number;
};

export type TopLinkItem = {
  blockId: string | null;
  title: string;
  platform: string;
  clicks: number;
  share: number;
};

export type ActivityItem = {
  type: "view" | "click" | "subscriber";
  detail: string;
  country: string | null;
  /** ISO timestamp. */
  at: string;
};

export type InsightsDto = {
  days: number | null;
  views: TrendStat;
  clicks: TrendStat;
  uniqueVisitors: TrendStat;
  ctr: TrendStat;
  daily: DailyPoint[];
  hourly: number[];
  topLinks: TopLinkItem[];
  referrers: ShareItem[];
  activity: ActivityItem[];
};

export type SubscriberDto = {
  id: string;
  email: string;
  name: string | null;
  source: string | null;
  country: string | null;
  createdAt: string;
};

export type ContactSubmissionDto = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string;
  country: string | null;
  createdAt: string;
};

export type MonthlyPoint = {
  /** yyyy-mm (UTC). */
  month: string;
  /** Cumulative subscriber count at end of month. */
  total: number;
  added: number;
};

export type AudienceDto = {
  totalSubscribers: number;
  newThisMonth: TrendStat;
  growthRate: number | null;
  uniqueVisitors30d: TrendStat;
  monthly: MonthlyPoint[];
  recentSubscribers: SubscriberDto[];
  contactSubmissions: ContactSubmissionDto[];
  devices: ShareItem[];
  countries: CountryItem[];
  sources: ShareItem[];
};
