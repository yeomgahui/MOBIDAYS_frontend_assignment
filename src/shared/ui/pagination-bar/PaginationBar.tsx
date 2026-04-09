"use client";

const navButtonClass =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-900";

export interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  disabled?: boolean;
}

export function PaginationBar({
  page,
  totalPages,
  onPrev,
  onNext,
  disabled = false,
}: PaginationBarProps) {
  const atFirst = page <= 1;
  const atLast = page >= totalPages;

  return (
    <nav
      className="flex flex-wrap items-center justify-end gap-3"
      aria-label="페이지 탐색"
    >
      <span className="text-sm text-zinc-600 dark:text-zinc-400">
        {page} / {totalPages} 페이지
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className={navButtonClass}
          onClick={onPrev}
          disabled={disabled || atFirst}
          aria-label="이전 페이지"
        >
          이전
        </button>
        <button
          type="button"
          className={navButtonClass}
          onClick={onNext}
          disabled={disabled || atLast}
          aria-label="다음 페이지"
        >
          다음
        </button>
      </div>
    </nav>
  );
}
