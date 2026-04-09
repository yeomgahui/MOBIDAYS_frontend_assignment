"use client";

import {
  Cell,
  Pie,
  PieChart,
  Tooltip,
  type PieLabelRenderProps,
  type PieSectorDataItem,
  type TooltipPayload,
} from "recharts";

import { ChartShell } from "./ChartShell";

export interface DonutChartDatum {
  name: string;
  value: number;
  percent: number;
  formattedValue: string;
}

export interface DonutChartProps {
  data: readonly DonutChartDatum[];
  /** `name` 키(예: 플랫폼명)별 채우기 색 */
  fillsByName: Record<string, string>;
  /**
   * 비어 있지 않으면, 이름이 포함된 슬라이스를 강조하고 나머지는 흐리게 표시합니다.
   * 비어 있으면 전 슬라이스 동일 강조(필터 없음).
   */
  activeNames: readonly string[];
  onSliceClick?: (name: string) => void;
  height?: number;
  className?: string;
  innerRadius?: number | string;
  outerRadius?: number | string;
  "aria-label"?: string;
}

const DEFAULT_INNER = "58%";
const DEFAULT_OUTER = "88%";

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayload;
}) {
  if (!active || payload == null || payload.length === 0) {
    return null;
  }
  const row = payload[0]?.payload as DonutChartDatum | undefined;
  if (row == null) {
    return null;
  }
  const pct = row.percent.toFixed(1);
  return (
    <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">
        {row.name}
      </p>
      <p className="tabular-nums text-zinc-700 dark:text-zinc-300">
        {row.formattedValue}{" "}
        <span className="text-zinc-500 dark:text-zinc-400">({pct}%)</span>
      </p>
    </div>
  );
}

function renderPercentLabel(props: PieLabelRenderProps): string {
  const { percent } = props;
  if (percent == null || Number.isNaN(Number(percent))) {
    return "";
  }
  const n = Number(percent);
  const pct = n <= 1 ? n * 100 : n;
  return `${Math.round(pct)}%`;
}

export function DonutChart({
  data,
  fillsByName,
  activeNames,
  onSliceClick,
  height = 280,
  className,
  innerRadius = DEFAULT_INNER,
  outerRadius = DEFAULT_OUTER,
  "aria-label": ariaLabel,
}: DonutChartProps) {
  const chartData = [...data];
  const hasActiveFilter = activeNames.length > 0;

  return (
    <div className={className} aria-label={ariaLabel}>
      <ChartShell height={height} width="100%">
        <PieChart>
          <Tooltip
            content={(props) => (
              <DonutTooltip active={props.active} payload={props.payload} />
            )}
          />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            labelLine={false}
            label={renderPercentLabel}
            onClick={(data: PieSectorDataItem) => {
              const name = data.name;
              if (name != null && String(name) !== "") {
                onSliceClick?.(String(name));
              }
            }}
          >
            {chartData.map((entry) => {
              const fill = fillsByName[entry.name] ?? "#a1a1aa";
              const isHighlighted =
                !hasActiveFilter || activeNames.includes(entry.name);
              return (
                <Cell
                  key={entry.name}
                  fill={fill}
                  fillOpacity={isHighlighted ? 1 : 0.35}
                  stroke={isHighlighted ? "#18181b" : "transparent"}
                  strokeWidth={isHighlighted ? 2 : 0}
                  className={
                    onSliceClick != null
                      ? "cursor-pointer outline-none transition-[fill-opacity,stroke-width] duration-150"
                      : "outline-none"
                  }
                />
              );
            })}
          </Pie>
        </PieChart>
      </ChartShell>
    </div>
  );
}
