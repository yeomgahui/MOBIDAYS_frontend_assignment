"use client";

import { useCallback, useState } from "react";

import { DatePicker, type DateRange } from "@/components/common/date-picker";
import {
  defaultToggleGroupRowClassName,
  ToggleGroup,
  ToggleItem,
} from "@/components/common/toggle-group";

import {
  CAMPAIGN_FILTER_PLATFORMS,
  CAMPAIGN_FILTER_STATUSES,
  type CampaignFilterPlatform,
  type CampaignFilterStatus,
} from "../model/campaign-filters";

const STATUS_LABEL: Record<CampaignFilterStatus, string> = {
  active: "활성",
  paused: "일시중지",
  ended: "종료",
};

export interface CampaignFilterBarProps {
  committedRange: { from: Date; to: Date };
  statuses: CampaignFilterStatus[];
  platforms: CampaignFilterPlatform[];
  onCommittedRangeChange: (range: { from: Date; to: Date }) => void;
  onStatusesChange: (next: CampaignFilterStatus[]) => void;
  onPlatformsChange: (next: CampaignFilterPlatform[]) => void;
  onReset: () => void;
  onRegisterClick?: () => void;
}

function MultiSummaryLabel({ emptyLabel }: { emptyLabel: string }) {
  return (
    <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
      ({emptyLabel})
    </span>
  );
}

export function CampaignFilterBar({
  committedRange,
  statuses,
  platforms,
  onCommittedRangeChange,
  onStatusesChange,
  onPlatformsChange,
  onReset,
  onRegisterClick,
}: CampaignFilterBarProps) {
  const [rangeDraft, setRangeDraft] = useState<DateRange | undefined>(() => ({
    from: committedRange.from,
    to: committedRange.to,
  }));

  const fromMs = committedRange.from.getTime();
  const toMs = committedRange.to.getTime();
  const [prevCommittedMs, setPrevCommittedMs] = useState(() => ({
    from: fromMs,
    to: toMs,
  }));

  if (prevCommittedMs.from !== fromMs || prevCommittedMs.to !== toMs) {
    setPrevCommittedMs({ from: fromMs, to: toMs });
    setRangeDraft({
      from: committedRange.from,
      to: committedRange.to,
    });
  }

  function handleRangeSelect(next: DateRange | undefined) {
    setRangeDraft(next);
    if (next?.from && next?.to) {
      onCommittedRangeChange({ from: next.from, to: next.to });
    }
  }

  const handleStatusChange = useCallback(
    (values: string[]) => {
      onStatusesChange(values as CampaignFilterStatus[]);
    },
    [onStatusesChange],
  );

  const handlePlatformChange = useCallback(
    (values: string[]) => {
      onPlatformsChange(values as CampaignFilterPlatform[]);
    },
    [onPlatformsChange],
  );

  const handleResetClick = useCallback(() => {
    onReset();
  }, [onReset]);

  const handleRegisterClick = useCallback(() => {
    onRegisterClick?.();
  }, [onRegisterClick]);

  const toolbarButtonClassName =
    "shrink-0 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

  return (
    <section
      className="flex w-full max-w-full flex-col gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
      aria-label="캠페인 필터"
    >
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[12rem] flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            실행 기간
          </span>
          <DatePicker
            mode="range"
            selected={rangeDraft}
            onSelect={handleRangeSelect}
            placeholder="기간 선택"
            className="w-full min-w-0"
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            상태{" "}
            {statuses.length === 0 ? (
              <MultiSummaryLabel emptyLabel="전체" />
            ) : null}
          </span>
          <ToggleGroup
            type="multiple"
            value={statuses}
            onValueChange={handleStatusChange}
            className={defaultToggleGroupRowClassName}
            aria-label="캠페인 상태 필터"
          >
            {CAMPAIGN_FILTER_STATUSES.map((s) => (
              <ToggleItem key={s} value={s}>
                {STATUS_LABEL[s]}
              </ToggleItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            플랫폼{" "}
            {platforms.length === 0 ? (
              <MultiSummaryLabel emptyLabel="전체" />
            ) : null}
          </span>
          <ToggleGroup
            type="multiple"
            value={platforms}
            onValueChange={handlePlatformChange}
            className={defaultToggleGroupRowClassName}
            aria-label="광고 플랫폼 필터"
          >
            {CAMPAIGN_FILTER_PLATFORMS.map((p) => (
              <ToggleItem key={p} value={p}>
                {p}
              </ToggleItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          {onRegisterClick ? (
            <button
              type="button"
              onClick={handleRegisterClick}
              className={toolbarButtonClassName}
            >
              캠페인 등록
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleResetClick}
            className={toolbarButtonClassName}
          >
            초기화
          </button>
        </div>
      </div>
    </section>
  );
}
