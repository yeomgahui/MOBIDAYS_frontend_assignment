import { format } from "date-fns";

import type { DailyStat } from "@/types/daily-stat";
import type { DateString } from "@/types/date-string";

import type { CampaignFilters } from "./campaign-filters";

/** 목 데이터에 `null`이 섞일 수 있어 방어적으로 처리합니다. */
function toComparableYmd(value: DateString | null | undefined): string | null {
  if (value == null || typeof value !== "string") {
    return null;
  }
  const normalized = value.trim().replace(/\//g, "-");
  if (!normalized) {
    return null;
  }
  return normalized;
}

function filterBoundsYmd(
  range: NonNullable<CampaignFilters["executionRange"]>,
): { start: string; end: string } {
  return {
    start: format(range.from, "yyyy-MM-dd"),
    end: format(range.to, "yyyy-MM-dd"),
  };
}

export function filterDailyStatsForCampaignDashboard(
  stats: DailyStat[],
  filters: CampaignFilters,
  visibleCampaignIds: ReadonlySet<string>,
): DailyStat[] {
  return stats.filter((row) => {
    if (!visibleCampaignIds.has(row.campaignId)) {
      return false;
    }
    if (filters.executionRange?.from && filters.executionRange.to) {
      const { start, end } = filterBoundsYmd(filters.executionRange);
      const d = toComparableYmd(row.date);
      if (d == null || d < start || d > end) {
        return false;
      }
    }
    return true;
  });
}
