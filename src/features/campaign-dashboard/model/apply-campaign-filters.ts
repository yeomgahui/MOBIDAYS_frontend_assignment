import { format } from "date-fns";

import type { Campaign } from "@/types";
import type { DailyStat } from "@/types/daily-stat";
import type { DateString } from "@/types/date-string";

import type {
  CampaignFilterPlatform,
  CampaignFilterStatus,
  CampaignFilters,
} from "./campaign-filters";

const OPEN_ENDED_CAMPAIGN_END = "9999-12-31";

const PLATFORM_NORMALIZE: Record<string, CampaignFilterPlatform> = {
  Google: "Google",
  Meta: "Meta",
  Naver: "Naver",
  Facebook: "Meta",
  facebook: "Meta",
  네이버: "Naver",
};

export function normalizeCampaignPlatform(
  raw: string,
): CampaignFilterPlatform | null {
  const direct = PLATFORM_NORMALIZE[raw];
  if (direct) {
    return direct;
  }
  return null;
}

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

/** 포함 구간 [a,b]와 [c,d] 겹침 (문자열 YYYY-MM-DD 비교). */
function rangesOverlapInclusive(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}

function campaignOverlapsFilterRange(
  campaign: Campaign,
  filterRange: NonNullable<CampaignFilters["executionRange"]>,
): boolean {
  const { start: f0, end: f1 } = filterBoundsYmd(filterRange);
  const c0 = toComparableYmd(campaign.startDate);
  if (!c0) {
    return false;
  }
  const endRaw = toComparableYmd(campaign.endDate);
  const c1 = endRaw ?? OPEN_ENDED_CAMPAIGN_END;
  return rangesOverlapInclusive(c0, c1, f0, f1);
}

function matchesStatusFilter(
  status: Campaign["status"],
  selected: CampaignFilterStatus[],
): boolean {
  if (selected.length === 0) {
    return true;
  }
  return selected.some((s) => s === status);
}

function matchesPlatformFilter(
  platform: string,
  selected: CampaignFilterPlatform[],
): boolean {
  if (selected.length === 0) {
    return true;
  }
  const normalized = normalizeCampaignPlatform(platform);
  if (!normalized) {
    return false;
  }
  return selected.includes(normalized);
}

export function applyCampaignFilters(
  campaigns: Campaign[],
  filters: CampaignFilters,
): Campaign[] {
  return campaigns.filter((c) => {
    if (!matchesStatusFilter(c.status, filters.statuses)) {
      return false;
    }
    if (!matchesPlatformFilter(c.platform, filters.platforms)) {
      return false;
    }
    if (filters.executionRange?.from && filters.executionRange.to) {
      if (!campaignOverlapsFilterRange(c, filters.executionRange)) {
        return false;
      }
    }
    return true;
  });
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
