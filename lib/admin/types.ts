export type AdminStatsRange = 7 | 30 | 90;

export type AdminKpi = {
  value: number | string;
  change: number | null;
};

export type AdminDailyPoint = {
  date: string;
  value: number;
};

export type AdminDualDailyPoint = {
  date: string;
  primary: number;
  secondary: number;
};

export type AdminShareItem = {
  label: string;
  count: number;
  share: number;
};

export type AdminPlatformStatsDto = {
  rangeDays: AdminStatsRange;
  kpis: {
    totalUsers: AdminKpi;
    activeUsers: AdminKpi;
    newUsersToday: AdminKpi;
    proSubscribers: AdminKpi;
    revenue: AdminKpi;
    mrr: AdminKpi;
    arr: AdminKpi;
    churnRate: AdminKpi;
    conversionRate: AdminKpi;
    totalBioPages: AdminKpi;
    totalViews: AdminKpi;
    storageUsage: AdminKpi;
  };
  charts: {
    userGrowth: AdminDualDailyPoint[];
    revenueGrowth: AdminDailyPoint[];
    subscriptionGrowth: AdminDailyPoint[];
    dailyActiveUsers: AdminDailyPoint[];
    pageViews: AdminDailyPoint[];
    topTrafficSources: AdminShareItem[];
    deviceDistribution: AdminShareItem[];
    countryDistribution: AdminShareItem[];
  };
};
