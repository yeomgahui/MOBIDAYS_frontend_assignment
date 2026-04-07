"use client";

import {
  useCallback,
  useId,
  useMemo,
  type ChangeEvent,
} from "react";

import { PaginationBar } from "@/components/common/pagination-bar";
import {
  SortableTableHead,
  TableHeaderCheckbox,
  type TableHeaderCheckboxState,
} from "@/components/table";
import type { Campaign } from "@/types/campaign";

import {
  type CampaignManagementBulkStatus,
  type CampaignManagementSortKey,
  type CampaignManagementSortState,
  type CampaignManagementTableRow,
  resolveEffectiveCampaignStatus,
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

export interface CampaignManagementTablePanelProps {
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
  pageHeaderCheckboxState: TableHeaderCheckboxState;
  onToggleAllOnPage: () => void;
  statusOverrides: Readonly<Record<string, CampaignManagementBulkStatus>>;
  bulkStatus: CampaignManagementBulkStatus;
  onBulkStatusChange: (status: CampaignManagementBulkStatus) => void;
  onBulkApply: () => void;
}

export function CampaignManagementTablePanel({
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
