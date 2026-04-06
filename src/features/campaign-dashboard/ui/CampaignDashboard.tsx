"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { campaignsQueryOptions } from "@/queries/campaigns";
import { dailyStatsQueryOptions } from "@/queries/daily-stats";

import {
  createDefaultCampaignFilters,
  type CampaignFilterPlatform,
  type CampaignFilterStatus,
} from "../model/campaign-filters";
import {
  applyCampaignFilters,
  filterDailyStatsForCampaignDashboard,
} from "../model/apply-campaign-filters";
import { useCampaignFilters } from "../hooks/use-campaign-filters";
import { CampaignFilterBar } from "./CampaignFilterBar";

export function CampaignDashboard() {
  const { filters, setFilters, resetFilters } = useCampaignFilters();

  const campaignsQuery = useQuery(campaignsQueryOptions);
  const dailyStatsQuery = useQuery(dailyStatsQueryOptions);

  const fallbackRange = useMemo(
    () => createDefaultCampaignFilters().executionRange!,
    [],
  );

  const committedRange = filters.executionRange ?? fallbackRange;

  const filteredCampaigns = useMemo(() => {
    if (!campaignsQuery.data) {
      return [];
    }
    return applyCampaignFilters(campaignsQuery.data, filters);
  }, [campaignsQuery.data, filters]);

  const visibleCampaignIds = useMemo(() => {
    return new Set(filteredCampaigns.map((c) => c.id));
  }, [filteredCampaigns]);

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

  const aggregatedCost = useMemo(() => {
    return filteredDailyStats.reduce((sum, row) => sum + row.cost, 0);
  }, [filteredDailyStats]);

  const handleCommittedRangeChange = useCallback(
    (range: { from: Date; to: Date }) => {
      setFilters({ ...filters, executionRange: range });
    },
    [filters, setFilters],
  );

  const handleStatusesChange = useCallback(
    (statuses: CampaignFilterStatus[]) => {
      setFilters({ ...filters, statuses });
    },
    [filters, setFilters],
  );

  const handlePlatformsChange = useCallback(
    (platforms: CampaignFilterPlatform[]) => {
      setFilters({ ...filters, platforms });
    },
    [filters, setFilters],
  );

  const handleReset = useCallback(() => {
    resetFilters();
  }, [resetFilters]);

  const isLoading = campaignsQuery.isPending || dailyStatsQuery.isPending;
  const isError = campaignsQuery.isError || dailyStatsQuery.isError;
  const errorMessage =
    campaignsQuery.error instanceof Error
      ? campaignsQuery.error.message
      : dailyStatsQuery.error instanceof Error
        ? dailyStatsQuery.error.message
        : "데이터를 불러오지 못했습니다.";

  return (
    <div className="flex w-full flex-col gap-6">
      <CampaignFilterBar
        committedRange={committedRange}
        statuses={filters.statuses}
        platforms={filters.platforms}
        onCommittedRangeChange={handleCommittedRangeChange}
        onStatusesChange={handleStatusesChange}
        onPlatformsChange={handlePlatformsChange}
        onReset={handleReset}
      />

      {isLoading ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">로딩 중…</p>
      ) : null}

      {isError ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {!isLoading && !isError ? (
        <section
          className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          aria-label="필터 결과 요약"
        >
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            결과 요약
          </h2>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                캠페인 수
              </dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {filteredCampaigns.length}개
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                일별 통계 행 수 / 비용 합계
              </dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                {filteredDailyStats.length}행 ·{" "}
                {aggregatedCost.toLocaleString("ko-KR", {
                  maximumFractionDigits: 0,
                })}
                원
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              캠페인 목록 (최대 20건)
            </h3>
            {filteredCampaigns.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                조건에 맞는 캠페인이 없습니다.
              </p>
            ) : (
              <ul className="max-h-64 overflow-auto rounded-md border border-zinc-100 text-left dark:border-zinc-800">
                {filteredCampaigns.slice(0, 20).map((campaign) => (
                  <li
                    key={campaign.id}
                    className="border-b border-zinc-100 px-3 py-2 last:border-b-0 dark:border-zinc-800"
                  >
                    <span className="font-mono text-xs text-zinc-500">
                      {campaign.id}
                    </span>
                    <span className="mx-2 text-zinc-300 dark:text-zinc-600">
                      ·
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200">
                      {campaign.name ?? "(이름 없음)"}
                    </span>
                    <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {campaign.status}
                    </span>
                    <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {campaign.platform}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
