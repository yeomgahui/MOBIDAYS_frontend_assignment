import { endOfMonth, startOfMonth } from "date-fns";

export const CAMPAIGN_FILTER_STATUSES = ["active", "paused", "ended"] as const;
export type CampaignFilterStatus = (typeof CAMPAIGN_FILTER_STATUSES)[number];

export const CAMPAIGN_FILTER_PLATFORMS = ["Google", "Meta", "Naver"] as const;
export type CampaignFilterPlatform = (typeof CAMPAIGN_FILTER_PLATFORMS)[number];

export interface CampaignFilters {
  /** 기간 필터는 from·to가 모두 있을 때만 적용합니다. */
  executionRange: { from: Date; to: Date } | undefined;
  /** 빈 배열이면 상태 필터 없음(전체). */
  statuses: CampaignFilterStatus[];
  /** 빈 배열이면 플랫폼 필터 없음(전체). */
  platforms: CampaignFilterPlatform[];
}

/**
 * 기본 필터: 이번 달 1일~말일(로컬), 상태·플랫폼은 전체([]).
 * 리셋 및 URL 파서 기본값에 동일 함수를 사용해 중복을 제거합니다.
 */
export function createDefaultCampaignFilters(): CampaignFilters {
  const now = new Date();
  const from = startOfMonth(now);
  const to = endOfMonth(now);
  return {
    executionRange: { from, to },
    statuses: [],
    platforms: [],
  };
}

/**
 * 실제 fetch에는 붙이지 않을 수 있으나, 서버 필터 도입 시 그대로 확장할 수 있는 형태입니다.
 * 빈 배열인 다중 필터는 키를 생략합니다(미필터 = 전체).
 */
export function toCampaignQueryParams(filters: CampaignFilters): Record<
  string,
  string | undefined
> {
  const params: Record<string, string | undefined> = {};
  if (filters.executionRange?.from && filters.executionRange.to) {
    // 로컬 달력 기준 YYYY-MM-DD (API 규약에 맞게 조정 가능)
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    params.from = fmt(filters.executionRange.from);
    params.to = fmt(filters.executionRange.to);
  }
  if (filters.statuses.length > 0) {
    params.status = filters.statuses.join(",");
  }
  if (filters.platforms.length > 0) {
    params.platform = filters.platforms.join(",");
  }
  return params;
}
