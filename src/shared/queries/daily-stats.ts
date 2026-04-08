import { queryOptions } from "@tanstack/react-query";

import { fetchDailyStats } from "@/shared/api/daily-stats";
import {
  toExecutionRangeQueryParams,
  type CampaignFilters,
} from "@/features/campaign-dashboard/model/campaign-filters";

export const dailyStatsQueryKeyBase = ["daily_stats"] as const;

export function dailyStatsQueryOptions(filters: CampaignFilters) {
  const params = toExecutionRangeQueryParams(filters.executionRange);
  return queryOptions({
    queryKey: [...dailyStatsQueryKeyBase, params] as const,
    queryFn: () => fetchDailyStats(params),
  });
}
