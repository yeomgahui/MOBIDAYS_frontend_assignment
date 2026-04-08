"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import { type TableHeaderCheckboxState } from "@/shared/ui/table";
import { campaignsQueryOptions } from "@/screens/campaign-dashboard/queries/campaigns";
import { dailyStatsQueryOptions } from "@/screens/campaign-dashboard/queries/daily-stats";

import { useCampaignFilters } from "../hooks/use-campaign-filters";
import {
  buildCampaignManagementRows,
  filterDailyStatsByVisibleCampaigns,
} from "../model/campaign-performance-model";
import {
  campaignManagementTotalPages,
  filterCampaignRowsBySearch,
  type CampaignManagementBulkStatus,
  type CampaignManagementSortKey,
  type CampaignManagementSortState,
  paginateCampaignRows,
  sortCampaignRows,
} from "../model/campaign-management-table-model";

import { CampaignManagementTablePanel } from "./CampaignManagementTablePanel";

/**
 * 대시보드 필터와 동일한 `campaigns` / `daily_stats` 쿼리로 목록을 채우고,
 * 검색·정렬·페이지·벌크 상태는 로컬 상태로만 처리합니다(차트와 쿼리 키 공유).
 */
export function CampaignManagementTable() {
  const { filters } = useCampaignFilters();
  const campaignsQuery = useQuery(campaignsQueryOptions(filters));
  const dailyStatsQuery = useQuery(dailyStatsQueryOptions(filters));

  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<CampaignManagementSortState | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, CampaignManagementBulkStatus>
  >({});
  const [bulkStatus, setBulkStatus] =
    useState<CampaignManagementBulkStatus>("active");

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

  const baseRows = useMemo(
    () =>
      buildCampaignManagementRows(filteredCampaigns, filteredDailyStats),
    [filteredCampaigns, filteredDailyStats],
  );

  const totalCampaignCount = baseRows.length;

  const searchedRows = useMemo(
    () => filterCampaignRowsBySearch(baseRows, searchQuery),
    [baseRows, searchQuery],
  );

  const sortedRows = useMemo(
    () => sortCampaignRows(searchedRows, sort),
    [searchedRows, sort],
  );

  const totalPages = useMemo(
    () => campaignManagementTotalPages(sortedRows.length),
    [sortedRows.length],
  );

  const effectivePage = Math.min(Math.max(1, page), totalPages);

  const pageRows = useMemo(
    () => paginateCampaignRows(sortedRows, effectivePage),
    [sortedRows, effectivePage],
  );

  const pageHeaderCheckboxState = useMemo((): TableHeaderCheckboxState => {
    const ids = pageRows.map((r) => r.id);
    if (ids.length === 0) {
      return "unchecked";
    }
    const n = ids.filter((id) => selectedIds.has(id)).length;
    if (n === 0) {
      return "unchecked";
    }
    if (n === ids.length) {
      return "checked";
    }
    return "indeterminate";
  }, [pageRows, selectedIds]);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1);
  }, []);

  const handleSortKeyRequest = useCallback((key: CampaignManagementSortKey) => {
    setSort((prev) => {
      if (prev?.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  }, []);

  const handleToggleRow = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleAllOnPage = useCallback(() => {
    const ids = pageRows.map((r) => r.id);
    setSelectedIds((prev) => {
      const allSelected =
        ids.length > 0 && ids.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allSelected) {
        for (const id of ids) {
          next.delete(id);
        }
      } else {
        for (const id of ids) {
          next.add(id);
        }
      }
      return next;
    });
  }, [pageRows]);

  const handleBulkApply = useCallback(() => {
    if (selectedIds.size === 0) {
      return;
    }
    setStatusOverrides((prev) => {
      const next = { ...prev };
      for (const id of selectedIds) {
        next[id] = bulkStatus;
      }
      return next;
    });
  }, [bulkStatus, selectedIds]);

  const handlePrevPage = useCallback(() => {
    setPage((p) => Math.max(1, Math.min(p, totalPages) - 1));
  }, [totalPages]);

  const handleNextPage = useCallback(() => {
    setPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1));
  }, [totalPages]);

  const isLoading =
    campaignsQuery.isPending || dailyStatsQuery.isPending;
  const isError = campaignsQuery.isError || dailyStatsQuery.isError;
  const errorMessage =
    campaignsQuery.error instanceof Error
      ? campaignsQuery.error.message
      : dailyStatsQuery.error instanceof Error
        ? dailyStatsQuery.error.message
        : "캠페인 목록을 불러오지 못했습니다.";

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="캠페인 목록 로딩"
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 관리
        </h2>
        <div className="h-48 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
      </section>
    );
  }

  if (isError) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="캠페인 관리"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 관리
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      </section>
    );
  }

  if (totalCampaignCount === 0) {
    return (
      <section
        className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
        aria-label="캠페인 관리"
      >
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          캠페인 관리
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          표시할 캠페인이 없습니다.
        </p>
      </section>
    );
  }

  return (
    <CampaignManagementTablePanel
      rows={pageRows}
      totalCampaignCount={totalCampaignCount}
      filteredCount={searchedRows.length}
      searchQuery={searchQuery}
      onSearchQueryChange={handleSearchQueryChange}
      sort={sort}
      onSortKeyRequest={handleSortKeyRequest}
      page={effectivePage}
      totalPages={totalPages}
      onPrevPage={handlePrevPage}
      onNextPage={handleNextPage}
      selectedIds={selectedIds}
      onToggleRow={handleToggleRow}
      pageHeaderCheckboxState={pageHeaderCheckboxState}
      onToggleAllOnPage={handleToggleAllOnPage}
      statusOverrides={statusOverrides}
      bulkStatus={bulkStatus}
      onBulkStatusChange={setBulkStatus}
      onBulkApply={handleBulkApply}
    />
  );
}
