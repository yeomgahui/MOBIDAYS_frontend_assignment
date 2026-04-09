"use client";

import { useCallback, useMemo } from "react";
import { format, isValid, parseISO } from "date-fns";

import { LineChart, type LineChartSeries } from "@/shared/ui/charts/LineChart";
import { ChartCapsuleToggle } from "@/shared/ui/toggle-group";

import {
  DAILY_TREND_CHART_DISPLAY_METRIC_LABELS,
  DAILY_TREND_CHART_DISPLAY_METRIC_ORDER,
  DAILY_TREND_CHART_DISPLAY_METRIC_STROKES,
} from "../model/build-daily-trend-chart-data";
import type {
  DailyTrendChartRow,
  TrendMetric,
} from "../model/build-daily-trend-chart-data";
import { buildTrendTooltipContent } from "./DailyTrendChartTooltip";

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
    for (const metric of DAILY_TREND_CHART_DISPLAY_METRIC_ORDER) {
      if (activeMetrics.includes(metric)) {
        series.push({
          dataKey: metric,
          name: DAILY_TREND_CHART_DISPLAY_METRIC_LABELS[metric],
          stroke: DAILY_TREND_CHART_DISPLAY_METRIC_STROKES[metric],
        });
      }
    }
    return series;
  }, [activeMetrics]);

  const tooltipContent = useMemo(
    () => buildTrendTooltipContent(activeMetrics),
    [activeMetrics],
  );

  const metricToggleOptions = useMemo(
    () =>
      DAILY_TREND_CHART_DISPLAY_METRIC_ORDER.map((metric) => ({
        value: metric,
        label: DAILY_TREND_CHART_DISPLAY_METRIC_LABELS[metric],
      })),
    [],
  );

  const handleMetricsValueChange = useCallback(
    (vals: string[]) => {
      onActiveMetricsChange(vals as TrendMetric[]);
    },
    [onActiveMetricsChange],
  );

  return (
    <div className="space-y-3">
      <ChartCapsuleToggle
        mode="multiple"
        aria-label="표시할 지표"
        options={metricToggleOptions}
        value={activeMetrics}
        onValueChange={handleMetricsValueChange}
        preventEmpty
        isItemDisabled={(val, selected) =>
          selected.length === 1 && selected.includes(val)
        }
      />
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
