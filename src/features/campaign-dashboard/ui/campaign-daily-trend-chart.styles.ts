/** 차트 지표 토글: 필터 바(`rounded-md`)와 달리 캡슐(`rounded-full`) 스타일 */
export const chartMetricToggleItemClassName =
  "rounded-full border px-3 py-1 text-xs font-medium outline-none transition-colors " +
  "border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 " +
  "focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 " +
  "data-[state=on]:border-zinc-300 data-[state=on]:bg-zinc-900 data-[state=on]:text-white " +
  "dark:data-[state=on]:border-zinc-600 dark:data-[state=on]:bg-zinc-100 dark:data-[state=on]:text-zinc-900";

export const dailyTrendTooltipRootClassName =
  "rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm shadow-md dark:border-zinc-700 dark:bg-zinc-900";

export const dailyTrendTooltipTitleClassName =
  "mb-1 font-medium text-zinc-900 dark:text-zinc-100";

export const dailyTrendTooltipListClassName =
  "space-y-0.5 text-zinc-700 dark:text-zinc-300";

export const dailyTrendTooltipListRowClassName = "flex gap-2";

export const dailyTrendTooltipValueClassName = "tabular-nums";
