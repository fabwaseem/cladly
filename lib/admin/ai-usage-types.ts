export type AdminAiUsageRange = 7 | 30 | 90;

export type AdminAiUsageDailyPoint = {
  date: string;
  requests: number;
  tokens: number;
  costUsd: number;
  credits: number;
};

export type AdminAiUsageFeatureBreakdown = {
  feature: string;
  requests: number;
  tokens: number;
  costUsd: number;
  credits: number;
};

export type AdminAiUsageTopUser = {
  userId: string;
  email: string;
  name: string;
  requests: number;
  tokens: number;
  costUsd: number;
  credits: number;
};

export type AdminAiUsageRecentRequest = {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  feature: string;
  model: string;
  status: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  estimatedCostUsd: number;
  creditsCharged: number;
  latencyMs: number | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
};

export type AdminAiUsageStatsDto = {
  rangeDays: AdminAiUsageRange;
  totals: {
    requests: number;
    successRequests: number;
    errorRequests: number;
    tokens: number;
    costUsd: number;
    creditsCharged: number;
  };
  daily: AdminAiUsageDailyPoint[];
  byFeature: AdminAiUsageFeatureBreakdown[];
  topUsers: AdminAiUsageTopUser[];
  recentRequests: AdminAiUsageRecentRequest[];
};
