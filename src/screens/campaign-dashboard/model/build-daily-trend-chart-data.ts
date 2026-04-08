import { compareAsc, isValid, parseISO } from "date-fns";

import { toNonNegativeFiniteMetric } from "@/shared/lib/metrics";
import type { DailyStat } from "@/shared/types";

export type TrendMetric = "impressions" | "clicks";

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
