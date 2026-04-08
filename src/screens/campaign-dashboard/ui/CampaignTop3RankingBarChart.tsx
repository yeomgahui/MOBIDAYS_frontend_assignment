"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { BarChart } from "@/shared/ui/charts/BarChart";
import { ChartCapsuleToggle } from "@/shared/ui/toggle-group";
import { campaignsQueryOptions } from "@/screens/campaign-dashboard/queries/campaigns";
import { dailyStatsQueryOptions } from "@/screens/campaign-dashboard/queries/daily-stats";

import { useCampaignFilters } from "../hooks/use-campaign-filters";
import { filterDailyStatsByVisibleCampaigns } from "../model/apply-campaign-filters";
import { buildCampaignManagementRows } from "../model/campaign-management-table-model";
import {
  buildRankingBarChartData,
  RANKING_METRIC_CONFIG,
  RANKING_METRICS,
  selectTopCampaignsByMetric,
  type RankingBarChartDatum,
  type RankingMetric,
} from "../model/campaign-ranking-metrics";

/** 1·2·3위 막대 색 (하단→상단 표시 순과 무관하게 `rank`로 매핑) */
const RANK_BAR_FILLS: Record<number, string> = {
  1: "#4f46e5",
  2: "#818cf8",
  3: "#c7d2fe",
};

export function CampaignTop3RankingBarChart() {
  const { filters } = useCampaignFilters();
  const [metric, setMetric] = useState<RankingMetric>("roas");

  const campaignsQuery = useQuery(campaignsQueryOptions(filters));
  const dailyStatsQuery = useQuery(dailyStatsQueryOptions(filters));

  const filteredCampaigns = useMemo(
    () => campaignsQuery.data ?? [],
    [campaignsQuery.data],
  );

  const visibleCampaignIds = useMemo(
    () => new Set(filteredCampaigns.map((c) => c.id)),
    [filteredCampaigns],
  );

  const filteredDailyStats = useMemo(() => {
    if (!dailyStatsQuery.data) {
      return [];
    }
    return filterDailyStatsByVisibleCampaigns(
      dailyStatsQuery.data,
      visibleCampaignIds,
    );
  }, [dailyStatsQuery.data, visibleCampaignIds]);

  const managementRows = useMemo(
    () => buildCampaignManagementRows(filteredCampaigns, filteredDailyStats),
    [filteredCampaigns, filteredDailyStats],
  );

  const top3 = useMemo(
    () => selectTopCampaignsByMetric(managementRows, metric, 3),
    [managementRows, metric],
  );

  /** Recharts 가로 막대: Y축은 데이터 배열의 앞쪽이 아래쪽 → 1위가 위에 오도록 역순 */
  const chartData: RankingBarChartDatum[] = useMemo(() => {
    const rows = buildRankingBarChartData(top3, metric);
    return [...rows].reverse();
  }, [top3, metric]);

  const barFills = useMemo(
    () => chartData.map((d) => RANK_BAR_FILLS[d.rank] ?? "#6366f1"),
    [chartData],
  );

  const xAxisTickFormatter = useCallback(
    (value: number) => {
      if (metric === "cpc") {
        return Math.round(value).toLocaleString("ko-KR");
      }
      return `${value.toFixed(1)}%`;
    },
    [metric],
  );

  const metricOptions = useMemo(
    () =>
      RANKING_METRICS.map((m) => ({
        value: m,
        label: RANKING_METRIC_CONFIG[m].label,
      })),
    [],
  );

  const metricDescription = RANKING_METRIC_CONFIG[metric].description;

  const handleMetricChange = useCallback((next: string) => {
    setMetric(next as RankingMetric);
  }, []);

  const isLoading =
    campaignsQuery.isPending || dailyStatsQuery.isPending;
  const isError = campaignsQuery.isError || dailyStatsQuery.isError;
  const errorMessage =
    campaignsQuery.error instanceof Error
      ? campaignsQuery.error.message
      : dailyStatsQuery.error instanceof Error
        ? dailyStatsQuery.error.message
        : "캠페인 랭킹 데이터를 불러오지 못했습니다.";

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="캠페인 랭킹 Top3 로딩"
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 랭킹 Top3
        </h2>
        <div className="h-[280px] animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
      </section>
    );
  }

  if (isError) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="캠페인 랭킹 Top3"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 랭킹 Top3
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      </section>
    );
  }

  if (filteredCampaigns.length === 0 || chartData.length === 0) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="캠페인 랭킹 Top3"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 랭킹 Top3
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          선택한 조건에 표시할 랭킹 데이터가 없습니다. 지표를 계산할 수 있는
          캠페인이 없을 수 있습니다.
        </p>
      </section>
    );
  }

  return (
    <section
      className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      aria-label="캠페인 랭킹 Top3"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 랭킹 Top3
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {metricDescription}
        </p>
      </div>
      <ChartCapsuleToggle
        mode="single"
        aria-label="랭킹 차트 지표"
        options={metricOptions}
        value={metric}
        onValueChange={handleMetricChange}
      />
      <BarChart<RankingBarChartDatum>
        data={chartData}
        categoryDataKey="categoryLabel"
        valueDataKey="value"
        formattedValueDataKey="formattedValue"
        height={Math.max(220, chartData.length * 72)}
        categoryAxisWidth={200}
        barFills={barFills}
        xAxisTickFormatter={xAxisTickFormatter}
        aria-label={`${RANKING_METRIC_CONFIG[metric].label} 기준 상위 캠페인 가로 막대 차트`}
      />
    </section>
  );
}
