"use client";

import { useQuery } from "@tanstack/react-query";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import { PaginationBar } from "@/components/common/pagination-bar";
import { SortableTableHead } from "@/components/table";
import { campaignsQueryOptions } from "@/queries/campaigns";
import { dailyStatsQueryOptions } from "@/queries/daily-stats";
import type { Campaign } from "@/types/campaign";

import { useCampaignFilters } from "../hooks/use-campaign-filters";
import { filterDailyStatsForCampaignDashboard } from "../model/apply-campaign-filters";
import {
  buildCampaignManagementRows,
  campaignManagementTotalPages,
  filterCampaignRowsBySearch,
  type CampaignManagementBulkStatus,
  type CampaignManagementSortKey,
  type CampaignManagementSortState,
  type CampaignManagementTableRow,
  paginateCampaignRows,
  resolveEffectiveCampaignStatus,
  sortCampaignRows,
} from "../model/campaign-management-table-model";

const BULK_STATUS_OPTIONS: { value: CampaignManagementBulkStatus; label: string }[] =
  [
    { value: "active", label: "진행중" },
    { value: "paused", label: "일시중지" },
    { value: "ended", label: "종료" },
  ];

const STATUS_CELL_LABEL: Record<Campaign["status"], string> = {
  active: "진행중",
  paused: "일시중지",
  ended: "종료",
  running: "진행중",
  stopped: "일시중지",
};

const krwFormat = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

const plainThClass =
  "px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400";

function formatPeriodCell(
  start: CampaignManagementTableRow["startDate"],
  end: CampaignManagementTableRow["endDate"],
): string {
  const normalizeYmd = (d: string | null) => {
    if (d == null || d === "") {
      return null;
    }
    const t = d.trim().replace(/\//g, "-");
    return t.length > 0 ? t : null;
  };
  const a = normalizeYmd(start);
  const b = normalizeYmd(end);
  if (a && b) {
    return `${a} ~ ${b}`;
  }
  if (a) {
    return a;
  }
  if (b) {
    return b;
  }
  return "—";
}

function formatTotalSpendCell(value: number): string {
  return krwFormat.format(value);
}

function formatCtrCell(ctr: number | null): string {
  if (ctr === null) {
    return "—";
  }
  return `${ctr.toFixed(2)}%`;
}

function formatCpcWonCell(cpc: number | null): string {
  if (cpc === null) {
    return "—";
  }
  return `${Math.round(cpc).toLocaleString("ko-KR")}원`;
}

function formatRoasPercentCell(roas: number | null): string {
  if (roas === null) {
    return "—";
  }
  return `${roas.toFixed(2)}%`;
}

type PageHeaderCheckboxState = "checked" | "indeterminate" | "unchecked";

interface CampaignManagementTablePanelProps {
  rows: CampaignManagementTableRow[];
  totalCampaignCount: number;
  filteredCount: number;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  sort: CampaignManagementSortState | null;
  onSortKeyRequest: (key: CampaignManagementSortKey) => void;
  page: number;
  totalPages: number;
  onPrevPage: () => void;
  onNextPage: () => void;
  selectedIds: ReadonlySet<string>;
  onToggleRow: (id: string) => void;
  pageHeaderCheckboxState: PageHeaderCheckboxState;
  onToggleAllOnPage: () => void;
  statusOverrides: Readonly<Record<string, CampaignManagementBulkStatus>>;
  bulkStatus: CampaignManagementBulkStatus;
  onBulkStatusChange: (status: CampaignManagementBulkStatus) => void;
  onBulkApply: () => void;
}

function TableHeaderCheckbox({
  state,
  onChange,
  ariaLabel,
}: {
  state: PageHeaderCheckboxState;
  onChange: () => void;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) {
      el.indeterminate = state === "indeterminate";
    }
  }, [state]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className="size-4 rounded border-zinc-400 accent-zinc-900 dark:border-zinc-500 dark:accent-zinc-100"
      checked={state === "checked"}
      onChange={onChange}
      aria-label={ariaLabel}
    />
  );
}

function CampaignManagementTablePanel({
  rows,
  totalCampaignCount,
  filteredCount,
  searchQuery,
  onSearchQueryChange,
  sort,
  onSortKeyRequest,
  page,
  totalPages,
  onPrevPage,
  onNextPage,
  selectedIds,
  onToggleRow,
  pageHeaderCheckboxState,
  onToggleAllOnPage,
  statusOverrides,
  bulkStatus,
  onBulkStatusChange,
  onBulkApply,
}: CampaignManagementTablePanelProps) {
  const searchFieldId = useId();
  const bulkSelectId = useId();

  const handleSearchInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      onSearchQueryChange(e.target.value);
    },
    [onSearchQueryChange],
  );

  const handleBulkSelect = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      onBulkStatusChange(e.target.value as CampaignManagementBulkStatus);
    },
    [onBulkStatusChange],
  );

  const sortDirectionFor = useCallback(
    (key: CampaignManagementSortKey): "asc" | "desc" | null => {
      if (sort?.key !== key) {
        return null;
      }
      return sort.direction;
    },
    [sort],
  );

  const hasSelection = selectedIds.size > 0;

  const countSummary = useMemo(() => {
    return `검색 결과 ${filteredCount}건 / 전체 ${totalCampaignCount}건`;
  }, [filteredCount, totalCampaignCount]);

  return (
    <section
      className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      aria-label="캠페인 관리"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            캠페인 관리
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {countSummary}
          </p>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-1">
          <label
            htmlFor={searchFieldId}
            className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            캠페인명 검색
          </label>
          <input
            id={searchFieldId}
            type="search"
            value={searchQuery}
            onChange={handleSearchInput}
            placeholder="이름으로 필터"
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900/40"
        role="toolbar"
        aria-label="선택한 캠페인 일괄 상태 변경"
      >
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          선택 {selectedIds.size}건
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={bulkSelectId}
            className="text-xs text-zinc-600 dark:text-zinc-400"
          >
            상태
          </label>
          <select
            id={bulkSelectId}
            value={bulkStatus}
            onChange={handleBulkSelect}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-950"
          >
            {BULK_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
            disabled={!hasSelection}
            onClick={onBulkApply}
          >
            적용
          </button>
        </div>
      </div>

      {filteredCount === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          조건에 맞는 캠페인이 없습니다.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <th
                    scope="col"
                    className="w-10 px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400"
                  >
                    <TableHeaderCheckbox
                      state={pageHeaderCheckboxState}
                      onChange={onToggleAllOnPage}
                      ariaLabel="현재 페이지 행 전체 선택"
                    />
                  </th>
                  <th
                    scope="col"
                    className={`${plainThClass} min-w-[18rem]`}
                  >
                    캠페인명
                  </th>
                  <th
                    scope="col"
                    className={`${plainThClass} min-w-[8.5rem]`}
                  >
                    상태
                  </th>
                  <th scope="col" className={plainThClass}>
                    매체
                  </th>
                  <SortableTableHead
                    isActive={sort?.key === "period"}
                    direction={sortDirectionFor("period")}
                    onSortRequest={() => {
                      onSortKeyRequest("period");
                    }}
                  >
                    집행기간(시작일~종료일)
                  </SortableTableHead>
                  <SortableTableHead
                    align="end"
                    isActive={sort?.key === "totalSpend"}
                    direction={sortDirectionFor("totalSpend")}
                    onSortRequest={() => {
                      onSortKeyRequest("totalSpend");
                    }}
                  >
                    총 집행금액
                  </SortableTableHead>
                  <SortableTableHead
                    align="end"
                    isActive={sort?.key === "ctr"}
                    direction={sortDirectionFor("ctr")}
                    onSortRequest={() => {
                      onSortKeyRequest("ctr");
                    }}
                  >
                    CTR(%)
                  </SortableTableHead>
                  <SortableTableHead
                    align="end"
                    isActive={sort?.key === "cpc"}
                    direction={sortDirectionFor("cpc")}
                    onSortRequest={() => {
                      onSortKeyRequest("cpc");
                    }}
                  >
                    CPC(원)
                  </SortableTableHead>
                  <SortableTableHead
                    align="end"
                    isActive={sort?.key === "roas"}
                    direction={sortDirectionFor("roas")}
                    onSortRequest={() => {
                      onSortKeyRequest("roas");
                    }}
                  >
                    ROAS(%)
                  </SortableTableHead>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const effective = resolveEffectiveCampaignStatus(
                    row,
                    statusOverrides,
                  );
                  const statusLabel = STATUS_CELL_LABEL[effective];
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-zinc-100 dark:border-zinc-800/80"
                    >
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          className="size-4 rounded border-zinc-400 accent-zinc-900 dark:border-zinc-500 dark:accent-zinc-100"
                          checked={selectedIds.has(row.id)}
                          onChange={() => {
                            onToggleRow(row.id);
                          }}
                          aria-label={`${row.name || "이름 없음"} 선택`}
                        />
                      </td>
                      <td className="min-w-[18rem] px-3 py-2 text-zinc-900 dark:text-zinc-100">
                        {row.name || "—"}
                      </td>
                      <td className="min-w-[8.5rem] whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300">
                        {statusLabel}
                      </td>
                      <td className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                        {row.platform}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300">
                        {formatPeriodCell(row.startDate, row.endDate)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                        {formatTotalSpendCell(row.totalSpend)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                        {formatCtrCell(row.ctr)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                        {formatCpcWonCell(row.cpc)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                        {formatRoasPercentCell(row.roas)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPrev={onPrevPage}
            onNext={onNextPage}
          />
        </>
      )}
    </section>
  );
}

/**
 * 대시보드 필터와 동일한 `campaigns` / `daily_stats` 쿼리로 목록을 채우고,
 * 검색·정렬·페이지·벌크 상태는 로컬 상태로만 처리합니다(차트와 쿼리 키 공유).
 */
export function CampaignManagementTable() {
  const { filters } = useCampaignFilters();
  const campaignsQuery = useQuery(campaignsQueryOptions(filters));
  const dailyStatsQuery = useQuery(dailyStatsQueryOptions);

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
    return filterDailyStatsForCampaignDashboard(
      dailyStatsQuery.data,
      filters,
      visibleCampaignIds,
    );
  }, [dailyStatsQuery.data, filters, visibleCampaignIds]);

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

  const pageHeaderCheckboxState = useMemo((): PageHeaderCheckboxState => {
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
