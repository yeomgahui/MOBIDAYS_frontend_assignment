import type {
  AggregateCampaignMetricsResult,
  AggregatedCampaignMetrics,
  DailyStatMetrics,
} from "@/types/daily-stat-metrics";
import type { DailyStat } from "@/types";

/**
 * API/목 JSON에서 숫자가 문자열·누락·NaN인 경우를 합산 전에 보정합니다.
 * 음수·비유한값은 0으로 취급합니다.
 */
export function toNonNegativeFiniteMetric(n: unknown): number {
  if (typeof n === "number" && Number.isFinite(n) && n >= 0) {
    return n;
  }
  if (typeof n === "string") {
    const t = n.trim();
    if (t === "") {
      return 0;
    }
    const x = Number(t);
    if (Number.isFinite(x) && x >= 0) {
      return x;
    }
  }
  return 0;
}

/** 런타임에 문자열 등이 섞일 수 있어 `unknown`으로 정규화합니다. */
function toNullableNonNegativeFinite(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return value;
  }
  if (typeof value === "string") {
    const t = value.trim();
    if (t === "") {
      return null;
    }
    const x = Number(t);
    if (Number.isFinite(x) && x >= 0) {
      return x;
    }
  }
  return null;
}

/** 합산·파생 계산에 쓰기 전 `DailyStat` 숫자 필드를 안전하게 정규화합니다. */
export function normalizeDailyStatRow(stat: DailyStat): DailyStat {
  return {
    ...stat,
    impressions: toNonNegativeFiniteMetric(stat.impressions),
    clicks: toNonNegativeFiniteMetric(stat.clicks),
    conversions: toNonNegativeFiniteMetric(stat.conversions),
    cost: toNonNegativeFiniteMetric(stat.cost),
    conversionsValue: toNullableNonNegativeFinite(stat.conversionsValue),
  };
}

function isAggregatableRow(stat: DailyStat): boolean {
  return (
    typeof stat.campaignId === "string" && stat.campaignId.trim().length > 0
  );
}

export function computeDailyStatMetrics(stat: DailyStat): DailyStatMetrics {
  const s = normalizeDailyStatRow(stat);
  const { impressions, clicks, conversions, cost } = s;
  const ctr =
    impressions > 0 ? (clicks / impressions) * 100 : null;
  const cpc = clicks > 0 ? cost / clicks : null;
  const cvr = clicks > 0 ? conversions / clicks : null;
  const roas =
    s.conversionsValue !== null && cost > 0
      ? (s.conversionsValue / cost) * 100
      : null;
  return { ctr, cpc, cvr, roas };
}

function sumDailyStatsRaw(stats: DailyStat[]): AggregatedCampaignMetrics {
  let impressions = 0;
  let clicks = 0;
  let conversions = 0;
  let cost = 0;
  let conversionsValueSum = 0;
  let hasConversionsValue = false;

  for (const s of stats) {
    impressions += s.impressions;
    clicks += s.clicks;
    conversions += s.conversions;
    cost += s.cost;
    if (s.conversionsValue !== null) {
      conversionsValueSum += s.conversionsValue;
      hasConversionsValue = true;
    }
  }

  return {
    impressions,
    clicks,
    conversions,
    cost,
    conversionsValueSum: hasConversionsValue ? conversionsValueSum : null,
  };
}

/**
 * 필터 조건에 맞는 일별 행 합산으로 파생 지표를 계산합니다.
 * - CTR (%), ROAS (%): 명세대로 × 100
 * - 분모 0 → 해당 지표 null
 */
function computeMetricsFromAggregated(
  totals: AggregatedCampaignMetrics,
): DailyStatMetrics {
  const { impressions, clicks, conversions, cost, conversionsValueSum } =
    totals;
  const ctr =
    impressions > 0 ? (clicks / impressions) * 100 : null;
  const cpc = clicks > 0 ? cost / clicks : null;
  const cvr = clicks > 0 ? conversions / clicks : null;
  const roas =
    conversionsValueSum !== null && cost > 0
      ? (conversionsValueSum / cost) * 100
      : null;
  return { ctr, cpc, cvr, roas };
}

export function aggregateCampaignMetrics(
  stats: DailyStat[],
): AggregateCampaignMetricsResult {
  const sanitized = stats
    .map(normalizeDailyStatRow)
    .filter(isAggregatableRow);
  const totals = sumDailyStatsRaw(sanitized);
  return {
    totals,
    metrics: computeMetricsFromAggregated(totals),
  };
}
