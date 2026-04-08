"use client";

import type { ReactNode } from "react";

export interface SortableTableHeadProps {
  children: ReactNode;
  /** 현재 컬럼이 정렬 기준인지 */
  isActive: boolean;
  /** 활성일 때만 사용; 비활성이면 null */
  direction: "asc" | "desc" | null;
  onSortRequest: () => void;
  className?: string;
  /** 숫자 컬럼 등 헤더 정렬 */
  align?: "start" | "end";
}

const baseThClass =
  "px-3 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400";

const buttonClassBase =
  "inline-flex w-full items-center gap-1 rounded px-1 py-0.5 outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-zinc-800";

function sortAriaSort(
  isActive: boolean,
  direction: "asc" | "desc" | null,
): "ascending" | "descending" | "none" {
  if (!isActive || direction === null) {
    return "none";
  }
  return direction === "asc" ? "ascending" : "descending";
}

export function SortableTableHead({
  children,
  isActive,
  direction,
  onSortRequest,
  className = "",
  align = "start",
}: SortableTableHeadProps) {
  const ariaSort = sortAriaSort(isActive, direction);
  const alignClass =
    align === "end" ? "text-right" : "text-left";
  const buttonClass =
    align === "end"
      ? `${buttonClassBase} justify-end`
      : `${buttonClassBase} text-left`;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={`${baseThClass} ${alignClass} ${className}`.trim()}
    >
      <button type="button" className={buttonClass} onClick={onSortRequest}>
        <span>{children}</span>
        {isActive && direction !== null ? (
          <span className="text-zinc-400" aria-hidden>
            {direction === "asc" ? "▲" : "▼"}
          </span>
        ) : (
          <span className="text-zinc-300 dark:text-zinc-600" aria-hidden>
            ↕
          </span>
        )}
      </button>
    </th>
  );
}
