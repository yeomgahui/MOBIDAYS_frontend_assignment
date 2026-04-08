"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { DonutChart, type DonutChartDatum } from "@/shared/ui/charts/DonutChart";
import { ChartCapsuleToggle } from "@/shared/ui/toggle-group";
import { formatCompactCount, formatKrw } from "@/shared/lib/format";
import { campaignsQueryOptions } from "@/screens/campaign-dashboard/queries/campaigns";
import { dailyStatsQueryOptions } from "@/screens/campaign-dashboard/queries/daily-stats";

import { useCampaignFilters } from "../hooks/use-campaign-filters";
import { filterDailyStatsByVisibleCampaigns } from "../model/apply-campaign-filters";
import {
  buildPlatformShareChartData,
  PLATFORM_DONUT_METRIC_LABELS,
  PLATFORM_DONUT_METRICS,
  type PlatformDonutMetric,
} from "../model/build-platform-share-chart-data";
import { PLATFORM_DONUT_CHART_FILLS } from "../model/platform-donut-chart-display";
import {
  CAMPAIGN_FILTER_PLATFORMS,
  type CampaignFilterPlatform,
} from "../model/campaign-filters";

function isFilterPlatform(s: string): s is CampaignFilterPlatform {
  return (CAMPAIGN_FILTER_PLATFORMS as readonly string[]).includes(s);
}

const PLATFORM_FILLS_RECORD: Record<string, string> = {
  ...PLATFORM_DONUT_CHART_FILLS,
};

export function CampaignPlatformDonutChart() {
  const { filters, setFilters } = useCampaignFilters();
  const [metric, setMetric] = useState<PlatformDonutMetric>("cost");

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

  const formatMetricValue = useCallback(
    (m: PlatformDonutMetric, value: number) =>
      m === "cost" ? formatKrw(value) : formatCompactCount(value),
    [],
  );

  const slices = useMemo(
    () =>
      buildPlatformShareChartData({
        campaigns: filteredCampaigns,
        filteredDailyStats,
        metric,
        formatMetricValue,
      }),
    [filteredCampaigns, filteredDailyStats, metric, formatMetricValue],
  );

  const donutData: DonutChartDatum[] = useMemo(
    () =>
      slices.map((s) => ({
        name: s.platform,
        value: s.value,
        percent: s.percent,
        formattedValue: s.formattedValue,
      })),
    [slices],
  );

  const handleSliceClick = useCallback(
    (name: string) => {
      if (!isFilterPlatform(name)) {
        return;
      }
      const prev = filters.platforms;
      const next = prev.includes(name)
        ? prev.filter((x) => x !== name)
        : [...prev, name];
      setFilters({ ...filters, platforms: next });
    },
    [filters, setFilters],
  );

  const handleMetricChange = useCallback((next: string) => {
    setMetric(next as PlatformDonutMetric);
  }, []);

  const metricOptions = useMemo(
    () =>
      PLATFORM_DONUT_METRICS.map((m) => ({
        value: m,
        label: PLATFORM_DONUT_METRIC_LABELS[m],
      })),
    [],
  );

  const isLoading =
    campaignsQuery.isPending || dailyStatsQuery.isPending;
  const isError = campaignsQuery.isError || dailyStatsQuery.isError;
  const errorMessage =
    campaignsQuery.error instanceof Error
      ? campaignsQuery.error.message
      : dailyStatsQuery.error instanceof Error
        ? dailyStatsQuery.error.message
        : "플랫폼별 통계를 불러오지 못했습니다.";

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="플랫폼별 성과 로딩"
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          플랫폼별 성과
        </h2>
        <div className="h-[280px] animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
      </section>
    );
  }

  if (isError) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="플랫폼별 성과"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          플랫폼별 성과
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      </section>
    );
  }

  if (filteredCampaigns.length === 0 || donutData.length === 0) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="플랫폼별 성과"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          플랫폼별 성과
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          선택한 조건에 해당하는 플랫폼 데이터가 없습니다.
        </p>
      </section>
    );
  }

  return (
    <section
      className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      aria-label="플랫폼별 성과"
    >
      <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        플랫폼별 성과
      </h2>
      <ChartCapsuleToggle
        mode="single"
        aria-label="플랫폼 차트 지표"
        options={metricOptions}
        value={metric}
        onValueChange={handleMetricChange}
      />
      <DonutChart
        data={donutData}
        fillsByName={PLATFORM_FILLS_RECORD}
        activeNames={filters.platforms}
        onSliceClick={handleSliceClick}
        aria-label="플랫폼 비중 도넛 차트"
      />
      <ul className="flex flex-wrap gap-3 text-xs text-zinc-600 dark:text-zinc-400">
        {CAMPAIGN_FILTER_PLATFORMS.map((p) => (
          <li key={p} className="flex items-center gap-1.5">
            <span
              className="inline-block size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: PLATFORM_DONUT_CHART_FILLS[p] }}
              aria-hidden
            />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
