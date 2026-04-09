import { normalizeDailyStatRow, toNonNegativeFiniteMetric } from "@/shared/lib/metrics";
import type { Campaign } from "@/shared/types/campaign";
import type { DailyStat } from "@/shared/types/daily-stat";

import {
  CAMPAIGN_FILTER_PLATFORMS,
  type CampaignFilterPlatform,
} from "./campaign-filters";

export const PLATFORM_DONUT_METRICS = [
  "cost",
  "impressions",
  "clicks",
  "conversions",
] as const;

export type PlatformDonutMetric = (typeof PLATFORM_DONUT_METRICS)[number];

export const PLATFORM_DONUT_METRIC_LABELS: Record<PlatformDonutMetric, string> =
  {
    cost: "비용",
    impressions: "노출수",
    clicks: "클릭수",
    conversions: "전환수",
  };

/** 플랫폼 도넛 차트/범례의 표시 색상(표현 레이어 전용). */
export const PLATFORM_DONUT_CHART_DISPLAY_FILLS: Record<
  CampaignFilterPlatform,
  string
> = {
  Google: "#6366f1",
  Meta: "#14b8a6",
  Naver: "#f59e0b",
};

export interface PlatformShareSlice {
  platform: CampaignFilterPlatform;
  value: number;
  percent: number;
  formattedValue: string;
}

function isCampaignFilterPlatform(s: string): s is CampaignFilterPlatform {
  return (CAMPAIGN_FILTER_PLATFORMS as readonly string[]).includes(s);
}

function metricField(
  row: DailyStat,
  metric: PlatformDonutMetric,
): number {
  switch (metric) {
    case "cost":
      return row.cost;
    case "impressions":
      return row.impressions;
    case "clicks":
      return row.clicks;
    case "conversions":
      return row.conversions;
    default: {
      const _exhaustive: never = metric;
      return _exhaustive;
    }
  }
}

export interface BuildPlatformShareChartDataParams {
  campaigns: readonly Campaign[];
  filteredDailyStats: readonly DailyStat[];
  metric: PlatformDonutMetric;
  formatMetricValue: (metric: PlatformDonutMetric, value: number) => string;
}

/**
 * 가시 캠페인의 일별 통계를 플랫폼(목록에 있는 매체만)별로 합산해 도넛용 슬라이스를 만듭니다.
 * 값이 0인 플랫폼은 슬라이스에서 생략합니다.
 */
export function buildPlatformShareChartData(
  params: BuildPlatformShareChartDataParams,
): PlatformShareSlice[] {
  const { campaigns, filteredDailyStats, metric, formatMetricValue } = params;

  const platformByCampaignId = new Map<string, CampaignFilterPlatform>();
  for (const c of campaigns) {
    if (isCampaignFilterPlatform(c.platform)) {
      platformByCampaignId.set(c.id, c.platform);
    }
  }

  const sums = new Map<CampaignFilterPlatform, number>();
  for (const p of CAMPAIGN_FILTER_PLATFORMS) {
    sums.set(p, 0);
  }

  for (const raw of filteredDailyStats) {
    const row = normalizeDailyStatRow(raw);
    const platform = platformByCampaignId.get(row.campaignId);
    if (platform === undefined) {
      continue;
    }
    const delta = toNonNegativeFiniteMetric(metricField(row, metric));
    sums.set(platform, (sums.get(platform) ?? 0) + delta);
  }

  const total = CAMPAIGN_FILTER_PLATFORMS.reduce(
    (acc, p) => acc + (sums.get(p) ?? 0),
    0,
  );

  const slices: PlatformShareSlice[] = [];
  for (const platform of CAMPAIGN_FILTER_PLATFORMS) {
    const value = sums.get(platform) ?? 0;
    if (value <= 0) {
      continue;
    }
    const percent = total > 0 ? (value / total) * 100 : 0;
    slices.push({
      platform,
      value,
      percent,
      formattedValue: formatMetricValue(metric, value),
    });
  }

  return slices;
}
