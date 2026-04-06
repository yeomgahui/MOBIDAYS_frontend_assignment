import type { TrendMetric } from "./build-daily-trend-chart-data";

export const DAILY_TREND_METRIC_ORDER: readonly TrendMetric[] = [
  "impressions",
  "clicks",
];

export const DAILY_TREND_METRIC_LABELS: Record<TrendMetric, string> = {
  impressions: "노출수",
  clicks: "클릭수",
};

export const DAILY_TREND_METRIC_STROKES: Record<TrendMetric, string> = {
  impressions: "#6366f1",
  clicks: "#14b8a6",
};
