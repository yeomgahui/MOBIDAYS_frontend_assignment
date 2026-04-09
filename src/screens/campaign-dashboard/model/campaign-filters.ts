import {
  endOfMonth,
  format,
  format as formatDate,
  isMatch,
  isValid,
  parse,
  startOfMonth,
} from "date-fns";
import { createParser } from "nuqs";

/**
 * 필터 도메인 모델/기본값/HTTP 쿼리 직렬화와 URL parser를 함께 담당합니다.
 */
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
 * 실행 기간만 GET 쿼리스트링으로 직렬화합니다 (`/daily_stats` 등).
 * from·to가 모두 있을 때만 키를 넣습니다.
 */
export function toExecutionRangeQueryParams(
  executionRange: CampaignFilters["executionRange"],
): Record<string, string> {
  const params: Record<string, string> = {};
  if (executionRange?.from && executionRange.to) {
    params.from = format(executionRange.from, "yyyy-MM-dd");
    params.to = format(executionRange.to, "yyyy-MM-dd");
  }
  return params;
}

/**
 * GET /campaigns 쿼리스트링으로 직렬화합니다.
 * 빈 배열인 다중 필터는 키를 생략합니다(미필터 = 전체).
 */
export function toCampaignQueryParams(
  filters: CampaignFilters,
): Record<string, string> {
  const params = toExecutionRangeQueryParams(filters.executionRange);
  if (filters.statuses.length > 0) {
    params.status = filters.statuses.join(",");
  }
  if (filters.platforms.length > 0) {
    params.platform = filters.platforms.join(",");
  }
  return params;
}

/**
 * URL query parser는 필터 모델과 같이 유지해 경계를 단순화합니다.
 * URL에는 타임존 없이 `YYYY-MM-DD`만 둡니다(로컬 달력 한 날짜).
 */
function serializeLocalYmd(date: Date): string {
  return formatDate(date, "yyyy-MM-dd");
}

function parseLocalYmd(value: string): Date | null {
  if (!isMatch(value, "yyyy-MM-dd")) {
    return null;
  }
  const dt = parse(value, "yyyy-MM-dd", new Date());
  return isValid(dt) ? dt : null;
}

export const parseAsLocalYmd = createParser({
  parse: parseLocalYmd,
  serialize: serializeLocalYmd,
  eq: (a, b) => serializeLocalYmd(a) === serializeLocalYmd(b),
});
