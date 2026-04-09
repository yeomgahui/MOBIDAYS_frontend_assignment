import { compareAsc, isValid, parseISO } from "date-fns";

import { toNonNegativeFiniteMetric } from "@/shared/lib/metrics";
import type { DailyStat } from "@/shared/types";

export type TrendMetric = "impressions" | "clicks";

/** Daily trend line chart의 표시 순서/라벨/색상(표현 레이어 전용). */
export const DAILY_TREND_CHART_DISPLAY_METRIC_ORDER: readonly TrendMetric[] = [
  "impressions",
  "clicks",
];

export const DAILY_TREND_CHART_DISPLAY_METRIC_LABELS: Record<TrendMetric, string> = {
  impressions: "노출수",
  clicks: "클릭수",
};

export const DAILY_TREND_CHART_DISPLAY_METRIC_STROKES: Record<TrendMetric, string> = {
  impressions: "#6366f1",
  clicks: "#14b8a6",
};

export interface DailyTrendChartRow
  extends Record<string, string | number | undefined> {
  date: string;
  impressions: number;
  clicks: number;
}

function toComparableYmd(value: string | null | undefined): string | null {
  if (value == null || typeof value !== "string") {
    return null;
  }
  const normalized = value.trim().replace(/\//g, "-");
  if (!normalized) {
    return null;
  }
  return normalized;
}

/**
 * 같은 날짜(YYYY-MM-DD)의 노출·클릭을 합산하고 날짜 오름차순으로 정렬합니다.
 * 비정상 `date` 행은 건너뜁니다.
 */
export function buildDailyTrendChartData(
  stats: readonly DailyStat[],
): DailyTrendChartRow[] {
  const byDate = new Map<string, { impressions: number; clicks: number }>();

  for (const row of stats) {
    const d = toComparableYmd(row.date);
    if (d == null) {
      continue;
    }
    const prev = byDate.get(d) ?? { impressions: 0, clicks: 0 };
    prev.impressions += toNonNegativeFiniteMetric(row.impressions);
    prev.clicks += toNonNegativeFiniteMetric(row.clicks);
    byDate.set(d, prev);
  }

  const rows: DailyTrendChartRow[] = Array.from(byDate.entries()).map(
    ([date, agg]) => ({
      date,
      impressions: agg.impressions,
      clicks: agg.clicks,
    }),
  );

  rows.sort((a, b) => {
    const da = parseISO(a.date);
    const db = parseISO(b.date);
    if (!isValid(da) || !isValid(db)) {
      return a.date.localeCompare(b.date);
    }
    return compareAsc(da, db);
  });

  return rows;
}
