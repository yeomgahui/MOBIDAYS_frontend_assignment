"use client";

import type { DataKey, TooltipProps } from "recharts";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartShell } from "./ChartShell";

export interface LineChartSeries<
  T extends Record<string, string | number | undefined>,
> {
  dataKey: keyof T & string;
  name?: string;
  stroke?: string;
}

export interface LineChartProps<
  T extends Record<string, string | number | undefined>,
> {
  data: readonly T[];
  xDataKey: keyof T & string;
  series: readonly LineChartSeries<T>[];
  height?: number;
  className?: string;
  xAxisTickFormatter?: (value: string | number, index: number) => string;
  tooltipContent?: TooltipProps["content"];
}

export function LineChart<T extends Record<string, string | number | undefined>>(
  props: LineChartProps<T>,
) {
  const {
    data,
    xDataKey,
    series,
    height = 300,
    className,
    xAxisTickFormatter,
    tooltipContent,
  } = props;

  return (
    <div className={className}>
      <ChartShell height={height} width="100%">
        <RechartsLineChart<T> data={[...data]}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis<T>
            dataKey={xDataKey as DataKey<T>}
            tickFormatter={xAxisTickFormatter}
          />
          <YAxis />
          <Tooltip content={tooltipContent} />
          <Legend />
          {series.map((item) => (
            <Line
              key={item.dataKey}
              type="monotone"
              dataKey={item.dataKey as DataKey<T>}
              name={item.name ?? item.dataKey}
              stroke={item.stroke}
              dot={false}
            />
          ))}
        </RechartsLineChart>
      </ChartShell>
    </div>
  );
}
