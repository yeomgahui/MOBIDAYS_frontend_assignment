import { aggregateCampaignMetrics } from "@/shared/lib/metrics";
import {
  formatCpcWonCell,
  formatCtrCell,
  formatRoasPercentCell,
} from "@/shared/lib/format";
import type { Campaign } from "@/shared/types/campaign";
import type { DailyStat } from "@/shared/types/daily-stat";
import type { DateString } from "@/shared/types/date-string";

/**
 * 테이블/랭킹 등 여러 UI가 공유하는 캠페인 성과 row 원시 데이터.
 * 표시 포맷은 각 UI 컴포넌트에서 담당합니다.
 */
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

/** API가 기간으로 자른 뒤, 화면에 보이는 캠페인만 남깁니다. */
export function filterDailyStatsByVisibleCampaigns(
  stats: readonly DailyStat[],
  visibleCampaignIds: ReadonlySet<string>,
): DailyStat[] {
  return stats.filter((row) => visibleCampaignIds.has(row.campaignId));
}

function groupDailyStatsByCampaign(
  stats: readonly DailyStat[],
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
  campaigns: readonly Campaign[],
  filteredDailyStats: readonly DailyStat[],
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

/**
 * Top3 랭킹은 `null`인 지표를 후보에서 제외해야 하며,
 * `sortCampaignRows`는 내림차순 시 null을 상단에 둘 수 있어 그대로 재사용하지 않습니다.
 */
export type RankingMetric = "roas" | "ctr" | "cpc";

export interface RankingMetricConfig {
  sortKey: "roas" | "ctr" | "cpc";
  higherIsBetter: boolean;
  label: string;
  /** 섹션 부제 등에 쓰는 한 줄 설명 */
  description: string;
  getRawValue: (row: CampaignManagementTableRow) => number | null;
  formatRowValue: (row: CampaignManagementTableRow) => string;
}

export const RANKING_METRICS: readonly RankingMetric[] = ["roas", "ctr", "cpc"];

export const RANKING_METRIC_CONFIG: Record<RankingMetric, RankingMetricConfig> = {
  roas: {
    sortKey: "roas",
    higherIsBetter: true,
    label: "ROAS",
    description: "선택 지표: ROAS · 높을수록 상위",
    getRawValue: (row) => row.roas,
    formatRowValue: (row) => formatRoasPercentCell(row.roas),
  },
  ctr: {
    sortKey: "ctr",
    higherIsBetter: true,
    label: "CTR",
    description: "선택 지표: CTR · 높을수록 상위",
    getRawValue: (row) => row.ctr,
    formatRowValue: (row) => formatCtrCell(row.ctr),
  },
  cpc: {
    sortKey: "cpc",
    higherIsBetter: false,
    label: "CPC",
    description: "선택 지표: CPC · 낮을수록 상위",
    getRawValue: (row) => row.cpc,
    formatRowValue: (row) => formatCpcWonCell(row.cpc),
  },
};

function compareRankingRows(
  a: CampaignManagementTableRow,
  b: CampaignManagementTableRow,
  metric: RankingMetric,
): number {
  const cfg = RANKING_METRIC_CONFIG[metric];
  const va = cfg.getRawValue(a);
  const vb = cfg.getRawValue(b);
  if (va === null || vb === null) {
    throw new Error("compareRankingRows: non-null values only");
  }
  if (cfg.higherIsBetter) {
    if (vb !== va) {
      return vb - va;
    }
  } else if (va !== vb) {
    return va - vb;
  }
  const byName = a.name.localeCompare(b.name, "ko");
  if (byName !== 0) {
    return byName;
  }
  return a.id.localeCompare(b.id);
}

/**
 * 지표가 `null`인 행은 제외한 뒤 정렬·tie-break하여 상위 `limit`건을 반환합니다.
 * `0`은 유효한 값으로 포함합니다.
 */
export function selectTopCampaignsByMetric(
  rows: readonly CampaignManagementTableRow[],
  metric: RankingMetric,
  limit: number,
): CampaignManagementTableRow[] {
  const cfg = RANKING_METRIC_CONFIG[metric];
  const candidates = rows.filter((row) => cfg.getRawValue(row) !== null);
  const sorted = [...candidates].sort((a, b) => compareRankingRows(a, b, metric));
  return sorted.slice(0, limit);
}

/** 가로 막대 차트용 데이터 (Y축 카테고리 라벨에 순위 접두 포함) */
export interface RankingBarChartDatum {
  /** Y축 — "1. 캠페인명" 형태 */
  categoryLabel: string;
  /** 막대 길이(원시 숫자) */
  value: number;
  formattedValue: string;
  rank: number;
  campaignId: string;
  [key: string]: string | number | undefined;
}

export function buildRankingBarChartData(
  topRows: readonly CampaignManagementTableRow[],
  metric: RankingMetric,
): RankingBarChartDatum[] {
  const cfg = RANKING_METRIC_CONFIG[metric];
  return topRows.map((row, index) => {
    const raw = cfg.getRawValue(row);
    if (raw === null) {
      throw new Error("buildRankingBarChartData: unexpected null metric");
    }
    const rank = index + 1;
    const displayName = row.name.trim() || "이름 없음";
    return {
      categoryLabel: `${rank}. ${displayName}`,
      value: raw,
      formattedValue: cfg.formatRowValue(row),
      rank,
      campaignId: row.id,
    };
  });
}
