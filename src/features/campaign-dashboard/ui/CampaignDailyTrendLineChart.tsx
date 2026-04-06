"use client";

import { useCallback, useMemo } from "react";
import { format, isValid, parseISO } from "date-fns";

import { LineChart, type LineChartSeries } from "@/components/common/charts/LineChart";
import {
  defaultToggleGroupRowClassName,
  ToggleGroup,
} from "@/components/common/toggle-group";

import type {
  DailyTrendChartRow,
  TrendMetric,
} from "../model/build-daily-trend-chart-data";
import {
  DAILY_TREND_METRIC_LABELS,
  DAILY_TREND_METRIC_ORDER,
  DAILY_TREND_METRIC_STROKES,
} from "../model/daily-trend-chart-display";
import { buildTrendTooltipContent } from "./DailyTrendChartTooltip";
import { chartMetricToggleItemClassName } from "./campaign-daily-trend-chart.styles";

export interface CampaignDailyTrendLineChartProps {
  data: readonly DailyTrendChartRow[];
  activeMetrics: readonly TrendMetric[];
  onActiveMetricsChange: (next: TrendMetric[]) => void;
}

export function CampaignDailyTrendLineChart({
  data,
  activeMetrics,
  onActiveMetricsChange,
}: CampaignDailyTrendLineChartProps) {
  const xAxisTickFormatter = useCallback((value: string | number) => {
    const s = String(value);
    const d = parseISO(s);
    return isValid(d) ? format(d, "M/d") : s;
  }, []);

  const lineSeries: LineChartSeries<DailyTrendChartRow>[] = useMemo(() => {
    const series: LineChartSeries<DailyTrendChartRow>[] = [];
    for (const metric of DAILY_TREND_METRIC_ORDER) {
      if (activeMetrics.includes(metric)) {
        series.push({
          dataKey: metric,
          name: DAILY_TREND_METRIC_LABELS[metric],
          stroke: DAILY_TREND_METRIC_STROKES[metric],
        });
      }
    }
    return series;
  }, [activeMetrics]);

  const tooltipContent = useMemo(
    () => buildTrendTooltipContent(activeMetrics),
    [activeMetrics],
  );

  const handleMetricsValueChange = useCallback(
    (vals: string[]) => {
      if (vals.length === 0) {
        return;
      }
      onActiveMetricsChange(vals as TrendMetric[]);
    },
    [onActiveMetricsChange],
  );

  return (
    <div className="space-y-3">
      <ToggleGroup
        type="multiple"
        className={defaultToggleGroupRowClassName}
        aria-label="표시할 지표"
        value={[...activeMetrics]}
        onValueChange={handleMetricsValueChange}
      >
        {DAILY_TREND_METRIC_ORDER.map((metric) => (
          <ToggleGroup.Item
            key={metric}
            value={metric}
            className={chartMetricToggleItemClassName}
            disabled={
              activeMetrics.length === 1 && activeMetrics.includes(metric)
            }
          >
            {DAILY_TREND_METRIC_LABELS[metric]}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup>
      <LineChart<DailyTrendChartRow>
        data={data}
        xDataKey="date"
        series={lineSeries}
        xAxisTickFormatter={xAxisTickFormatter}
        tooltipContent={tooltipContent}
      />
    </div>
  );
}
