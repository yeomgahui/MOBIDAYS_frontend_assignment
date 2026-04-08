import type { DailyStat } from "@/shared/types/daily-stat";

/** API가 기간으로 자른 뒤, 화면에 보이는 캠페인만 남깁니다. */
export function filterDailyStatsByVisibleCampaigns(
  stats: DailyStat[],
  visibleCampaignIds: ReadonlySet<string>,
): DailyStat[] {
  return stats.filter((row) => visibleCampaignIds.has(row.campaignId));
}
