"use client";

import type { DataKey } from "recharts";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";

import { ChartShell } from "./ChartShell";

export interface BarChartDatum extends Record<string, string | number | undefined> {
  categoryLabel: string;
  value: number;
  formattedValue: string;
}

export interface BarChartProps<T extends BarChartDatum> {
  data: readonly T[];
  /** Y축 카테고리 키 (가로 막대: 세로축 라벨) */
  categoryDataKey: keyof T & string;
  /** X축 값 키 */
  valueDataKey: keyof T & string;
  /** 막대 끝 라벨 등에 쓸 포맷된 값 키 */
  formattedValueDataKey: keyof T & string;
  height?: number;
  className?: string;
  /** 카테고리 축 넓이(px) — 긴 라벨용 */
  categoryAxisWidth?: number;
  barFill?: string;
  xAxisTickFormatter?: (value: number) => string;
  /** 길이가 `data`와 같으면 막대별 색 */
  barFills?: readonly string[];
  "aria-label"?: string;
}

function BarTooltipBody<T extends BarChartDatum>(props: {
  active: boolean | undefined;
  payload: TooltipContentProps<number, string>["payload"];
  categoryDataKey: keyof T & string;
  formattedValueDataKey: keyof T & string;
}) {
  const { active, payload, categoryDataKey, formattedValueDataKey } = props;
  if (!active || payload == null || payload.length === 0) {
    return null;
  }
  const row = payload[0]?.payload as T | undefined;
  if (row == null) {
    return null;
  }
  return (
    <div className="rounded-md border border-zinc-200 bg-white px-2.5 py-2 text-xs shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
      <div className="font-medium text-zinc-900 dark:text-zinc-100">
        {String(row[categoryDataKey])}
      </div>
      <div className="mt-0.5 tabular-nums text-zinc-600 dark:text-zinc-400">
        {String(row[formattedValueDataKey])}
      </div>
    </div>
  );
}

export function BarChart<T extends BarChartDatum>(props: BarChartProps<T>) {
  const {
    data,
    categoryDataKey,
    valueDataKey,
    formattedValueDataKey,
    height = 280,
    className,
    categoryAxisWidth = 160,
    barFill = "#6366f1",
    xAxisTickFormatter,
    barFills,
    "aria-label": ariaLabel,
  } = props;

  const chartData = [...data];

  return (
    <div className={className} role="img" aria-label={ariaLabel}>
      <ChartShell height={height} width="100%">
        <RechartsBarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 8, right: 56, left: 8, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            dataKey={valueDataKey as DataKey<T>}
            tickFormatter={xAxisTickFormatter}
          />
          <YAxis
            type="category"
            dataKey={categoryDataKey as DataKey<T>}
            width={categoryAxisWidth}
            tick={{ fontSize: 11 }}
            interval={0}
          />
          <Tooltip
            content={(tooltipProps) => (
              <BarTooltipBody<T>
                active={tooltipProps.active}
                payload={tooltipProps.payload}
                categoryDataKey={categoryDataKey}
                formattedValueDataKey={formattedValueDataKey}
              />
            )}
          />
          <Bar
            dataKey={valueDataKey as DataKey<T>}
            fill={barFill}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          >
            {barFills?.map((fill, index) => (
              <Cell key={`cell-${index}`} fill={fill} />
            ))}
            <LabelList
              dataKey={formattedValueDataKey as DataKey<T>}
              position="right"
              style={{ fontSize: 11, fill: "#71717a" }}
            />
          </Bar>
        </RechartsBarChart>
      </ChartShell>
    </div>
  );
}
