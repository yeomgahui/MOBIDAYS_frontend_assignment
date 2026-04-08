import {
  formatCpcWonCell,
  formatCtrCell,
  formatRoasPercentCell,
} from "@/lib/format/campaign-metric-format";

import type { CampaignManagementTableRow } from "./campaign-management-table-model";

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

export const RANKING_METRIC_CONFIG: Record<RankingMetric, RankingMetricConfig> =
  {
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
  const sorted = [...candidates].sort((a, b) =>
    compareRankingRows(a, b, metric),
  );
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
