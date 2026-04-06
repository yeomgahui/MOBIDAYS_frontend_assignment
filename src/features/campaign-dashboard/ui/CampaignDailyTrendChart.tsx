"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { campaignsQueryOptions } from "@/queries/campaigns";
import { dailyStatsQueryOptions } from "@/queries/daily-stats";

import { useCampaignFilters } from "../hooks/use-campaign-filters";
import {
  applyCampaignFilters,
  filterDailyStatsForCampaignDashboard,
} from "../model/apply-campaign-filters";
import {
  buildDailyTrendChartData,
  type TrendMetric,
} from "../model/build-daily-trend-chart-data";
import { CampaignDailyTrendLineChart } from "./CampaignDailyTrendLineChart";

const INITIAL_METRICS: TrendMetric[] = ["impressions", "clicks"];

export function CampaignDailyTrendChart() {
  const { filters } = useCampaignFilters();
  const campaignsQuery = useQuery(campaignsQueryOptions);
  const dailyStatsQuery = useQuery(dailyStatsQueryOptions);

  const [activeMetrics, setActiveMetrics] =
    useState<TrendMetric[]>(INITIAL_METRICS);

  const filteredCampaigns = useMemo(() => {
    if (!campaignsQuery.data) {
      return [];
    }
    return applyCampaignFilters(campaignsQuery.data, filters);
  }, [campaignsQuery.data, filters]);

  const visibleCampaignIds = useMemo(
    () => new Set(filteredCampaigns.map((c) => c.id)),
    [filteredCampaigns],
  );

  const filteredDailyStats = useMemo(() => {
    if (!dailyStatsQuery.data) {
      return [];
    }
    return filterDailyStatsForCampaignDashboard(
      dailyStatsQuery.data,
      filters,
      visibleCampaignIds,
    );
  }, [dailyStatsQuery.data, filters, visibleCampaignIds]);

  const chartRows = useMemo(
    () => buildDailyTrendChartData(filteredDailyStats),
    [filteredDailyStats],
  );

  const handleActiveMetricsChange = useCallback((next: TrendMetric[]) => {
    if (next.length === 0) {
      return;
    }
    setActiveMetrics(next);
  }, []);

  const isLoading =
    campaignsQuery.isPending || dailyStatsQuery.isPending;
  const isError = campaignsQuery.isError || dailyStatsQuery.isError;
  const errorMessage =
    campaignsQuery.error instanceof Error
      ? campaignsQuery.error.message
      : dailyStatsQuery.error instanceof Error
        ? dailyStatsQuery.error.message
        : "일별 통계를 불러오지 못했습니다.";

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="일별 트렌드 로딩"
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          일별 트렌드
        </h2>
        <div className="h-[300px] animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
      </section>
    );
  }

  if (isError) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="일별 트렌드"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          일별 트렌드
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      </section>
    );
  }

  if (filteredCampaigns.length === 0 || chartRows.length === 0) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="일별 트렌드"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          일별 트렌드
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          선택한 조건에 해당하는 일별 데이터가 없습니다.
        </p>
      </section>
    );
  }

  return (
    <section
      className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      aria-label="일별 트렌드"
    >
      <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        일별 트렌드
      </h2>
      <CampaignDailyTrendLineChart
        data={chartRows}
        activeMetrics={activeMetrics}
        onActiveMetricsChange={handleActiveMetricsChange}
      />
    </section>
  );
}
