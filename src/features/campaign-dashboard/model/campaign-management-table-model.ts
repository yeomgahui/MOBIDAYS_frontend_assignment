import { compareAsc } from "date-fns";

import { parseDateString } from "@/shared/lib/date";
import { aggregateCampaignMetrics } from "@/shared/lib/metrics";
import type { Campaign } from "@/shared/types/campaign";
import type { DailyStat } from "@/shared/types/daily-stat";
import type { DateString } from "@/shared/types/date-string";

/** 벌크/오버라이드에 쓰는 상태 값(API `CampaignStatus`의 부분집합) */
export type CampaignManagementBulkStatus = "active" | "paused" | "ended";

/** 집행기간·총 집행금액·CTR·CPC·ROAS만 정렬 대상 */
export type CampaignManagementSortKey =
  | "period"
  | "totalSpend"
  | "ctr"
  | "cpc"
  | "roas";

export interface CampaignManagementSortState {
  key: CampaignManagementSortKey;
  direction: "asc" | "desc";
}

/** 테이블 한 행의 정렬·필터용 원시 값(포맷은 UI에서) */
export interface CampaignManagementTableRow {
  id: string;
  name: string;
  apiStatus: Campaign["status"];
  platform: string;
  /** 대시보드 기간·캠페인에 맞게 필터된 일별 통계의 비용 합계 */
  totalSpend: number;
  startDate: DateString | null;
  endDate: DateString | null;
  /** CTR (%), 노출 0 등으로 계산 불가 시 null */
  ctr: number | null;
  /** CPC (원), 클릭 0이면 null */
  cpc: number | null;
  /** ROAS (%), 집행비 0·전환가치 없음이면 null */
  roas: number | null;
}

export const CAMPAIGN_MANAGEMENT_PAGE_SIZE = 10;

function parseComparableDate(value: DateString | null): Date | null {
  if (value == null) {
    return null;
  }
  return parseDateString(value);
}

function compareNullableDatesAsc(a: Date | null, b: Date | null): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  return compareAsc(a, b);
}

function compareNullableNumbersAsc(
  a: number | null,
  b: number | null,
): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}

function groupDailyStatsByCampaign(
  stats: DailyStat[],
): Map<string, DailyStat[]> {
  const map = new Map<string, DailyStat[]>();
  for (const row of stats) {
    const list = map.get(row.campaignId);
    if (list) {
      list.push(row);
    } else {
      map.set(row.campaignId, [row]);
    }
  }
  return map;
}

export function buildCampaignManagementRows(
  campaigns: Campaign[],
  filteredDailyStats: DailyStat[],
): CampaignManagementTableRow[] {
  const byCampaign = groupDailyStatsByCampaign(filteredDailyStats);
  return campaigns.map((campaign) => {
    const stats = byCampaign.get(campaign.id) ?? [];
    const { totals, metrics } = aggregateCampaignMetrics(stats);
    return {
      id: campaign.id,
      name: campaign.name ?? "",
      apiStatus: campaign.status,
      platform: campaign.platform,
      totalSpend: totals.cost,
      startDate: campaign.startDate,
      endDate: campaign.endDate,
      ctr: metrics.ctr,
      cpc: metrics.cpc,
      roas: metrics.roas,
    };
  });
}

export function filterCampaignRowsBySearch(
  rows: CampaignManagementTableRow[],
  searchQuery: string,
): CampaignManagementTableRow[] {
  const q = searchQuery.trim().toLowerCase();
  if (!q) {
    return [...rows];
  }
  return rows.filter((row) => row.name.toLowerCase().includes(q));
}

export function resolveEffectiveCampaignStatus(
  row: CampaignManagementTableRow,
  statusOverrides: Readonly<Record<string, CampaignManagementBulkStatus>>,
): Campaign["status"] {
  const o = statusOverrides[row.id];
  return o ?? row.apiStatus;
}

export function sortCampaignRows(
  rows: CampaignManagementTableRow[],
  sort: CampaignManagementSortState | null,
): CampaignManagementTableRow[] {
  if (sort === null) {
    return [...rows];
  }
  const mult = sort.direction === "asc" ? 1 : -1;
  const sorted = [...rows];
  sorted.sort((ra, rb) => {
    let cmp = 0;
    switch (sort.key) {
      case "period": {
        const sa = parseComparableDate(ra.startDate);
        const sb = parseComparableDate(rb.startDate);
        cmp = compareNullableDatesAsc(sa, sb);
        if (cmp === 0) {
          const ea = parseComparableDate(ra.endDate);
          const eb = parseComparableDate(rb.endDate);
          cmp = compareNullableDatesAsc(ea, eb);
        }
        break;
      }
      case "totalSpend": {
        cmp = ra.totalSpend === rb.totalSpend ? 0 : ra.totalSpend < rb.totalSpend ? -1 : 1;
        break;
      }
      case "ctr": {
        cmp = compareNullableNumbersAsc(ra.ctr, rb.ctr);
        break;
      }
      case "cpc": {
        cmp = compareNullableNumbersAsc(ra.cpc, rb.cpc);
        break;
      }
      case "roas": {
        cmp = compareNullableNumbersAsc(ra.roas, rb.roas);
        break;
      }
    }
    return cmp * mult;
  });
  return sorted;
}

export function paginateCampaignRows(
  rows: CampaignManagementTableRow[],
  page: number,
  pageSize: number = CAMPAIGN_MANAGEMENT_PAGE_SIZE,
): CampaignManagementTableRow[] {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

export function campaignManagementTotalPages(
  rowCount: number,
  pageSize: number = CAMPAIGN_MANAGEMENT_PAGE_SIZE,
): number {
  return Math.max(1, Math.ceil(Math.max(0, rowCount) / pageSize));
}
