import { type ReactNode } from "react";
import { format, isValid, parseISO } from "date-fns";
import type { TooltipContentProps } from "recharts";

import type { TrendMetric } from "../model/build-daily-trend-chart-data";
import {
  dailyTrendTooltipListClassName,
  dailyTrendTooltipListRowClassName,
  dailyTrendTooltipRootClassName,
  dailyTrendTooltipTitleClassName,
  dailyTrendTooltipValueClassName,
} from "./campaign-daily-trend-chart.styles";

function normalizeTooltipLabel(label: TooltipContentProps["label"]): string {
  if (typeof label === "string") {
    return label;
  }
  if (label != null) {
    return String(label);
  }
  return "";
}

function formatDailyTrendTooltipDateHeading(labelStr: string): string {
  const parsed = parseISO(labelStr);
  return isValid(parsed) ? format(parsed, "yyyy년 M월 d일") : labelStr;
}

function filterTooltipPayloadByActiveMetrics(
  payload: NonNullable<TooltipContentProps["payload"]>,
  activeMetrics: readonly TrendMetric[],
): NonNullable<TooltipContentProps["payload"]> {
  return payload.filter((entry) => {
    const key = entry.dataKey;
    if (key === "impressions") {
      return activeMetrics.includes("impressions");
    }
    if (key === "clicks") {
      return activeMetrics.includes("clicks");
    }
    return false;
  });
}

export function buildTrendTooltipContent(
  activeMetrics: readonly TrendMetric[],
): (props: TooltipContentProps) => ReactNode {
  return function TrendTooltip(props: TooltipContentProps) {
    const { active, label, payload } = props;
    if (!active || !payload?.length) {
      return null;
    }

    const labelStr = normalizeTooltipLabel(label);
    const dateHeading = formatDailyTrendTooltipDateHeading(labelStr);
    const visiblePayload = filterTooltipPayloadByActiveMetrics(
      payload,
      activeMetrics,
    );

    return (
      <div className={dailyTrendTooltipRootClassName}>
        <p className={dailyTrendTooltipTitleClassName}>{dateHeading}</p>
        <ul className={dailyTrendTooltipListClassName}>
          {visiblePayload.map((entry) => (
            <li
              key={String(entry.dataKey)}
              className={dailyTrendTooltipListRowClassName}
              style={{ color: entry.color ?? undefined }}
            >
              <span>{entry.name ?? String(entry.dataKey)}</span>
              <span className={dailyTrendTooltipValueClassName}>
                {typeof entry.value === "number"
                  ? entry.value.toLocaleString("ko-KR")
                  : entry.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  };
}
