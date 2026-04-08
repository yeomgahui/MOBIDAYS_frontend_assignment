import { compareAsc } from "date-fns";

import { parseDateString } from "@/shared/lib/date";
import type { Campaign } from "@/shared/types/campaign";
import type { DateString } from "@/shared/types/date-string";

import type { CampaignManagementTableRow } from "./campaign-performance-model";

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
