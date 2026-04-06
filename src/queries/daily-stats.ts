import { queryOptions } from "@tanstack/react-query";

import { fetchDailyStats } from "@/api/daily-stats";

export const dailyStatsQueryKey = ["daily_stats"] as const;

export const dailyStatsQueryOptions = queryOptions({
  queryKey: dailyStatsQueryKey,
  queryFn: fetchDailyStats,
});
