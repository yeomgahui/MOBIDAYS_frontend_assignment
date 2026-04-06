import type {
  AggregateCampaignMetricsResult,
  AggregatedCampaignMetrics,
  DailyStatMetrics,
} from "@/types/daily-stat-metrics";
import type { DailyStat } from "@/types";

export function computeDailyStatMetrics(stat: DailyStat): DailyStatMetrics {
  const { impressions, clicks, conversions, cost } = stat;
  const ctr = impressions > 0 ? clicks / impressions : 0;
  const cpc = clicks > 0 ? cost / clicks : 0;
  const cvr = clicks > 0 ? conversions / clicks : 0;
  const roas =
    stat.conversionsValue !== null && cost > 0
      ? stat.conversionsValue / cost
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

function computeMetricsFromAggregated(
  totals: AggregatedCampaignMetrics,
): DailyStatMetrics {
  const { impressions, clicks, conversions, cost, conversionsValueSum } = totals;
  return {
    ctr: impressions > 0 ? clicks / impressions : 0,
    cpc: clicks > 0 ? cost / clicks : 0,
    cvr: clicks > 0 ? conversions / clicks : 0,
    roas:
      conversionsValueSum !== null && cost > 0
        ? conversionsValueSum / cost
        : null,
  };
}

export function aggregateCampaignMetrics(
  stats: DailyStat[],
): AggregateCampaignMetricsResult {
  const totals = sumDailyStatsRaw(stats);
  return {
    totals,
    metrics: computeMetricsFromAggregated(totals),
  };
}
