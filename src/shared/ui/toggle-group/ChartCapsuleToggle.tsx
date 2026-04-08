"use client";

import { useCallback } from "react";

import { ToggleGroup } from "./ToggleGroup";
import { defaultToggleGroupRowClassName } from "./toggle-group-styles";
import { chartCapsuleToggleItemClassName } from "./chart-capsule-toggle.styles";

export interface ChartCapsuleToggleOption {
  value: string;
  label: string;
}

export interface ChartCapsuleToggleSingleProps {
  mode: "single";
  options: ChartCapsuleToggleOption[];
  value: string;
  onValueChange: (next: string) => void;
  "aria-label": string;
  className?: string;
}

export interface ChartCapsuleToggleMultipleProps {
  mode: "multiple";
  options: ChartCapsuleToggleOption[];
  value: readonly string[];
  onValueChange: (next: string[]) => void;
  "aria-label": string;
  /** true이면 선택을 모두 해제하는 변경은 무시합니다(상위 상태 유지). */
  preventEmpty?: boolean;
  isItemDisabled?: (value: string, selectedValues: readonly string[]) => boolean;
  className?: string;
}

export type ChartCapsuleToggleProps =
  | ChartCapsuleToggleSingleProps
  | ChartCapsuleToggleMultipleProps;

function ChartCapsuleToggleSingle({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: Omit<ChartCapsuleToggleSingleProps, "mode">) {
  const rowClass = className ?? defaultToggleGroupRowClassName;
  const handleSingleChange = useCallback(
    (next: string | undefined) => {
      if (next === undefined || next === "") {
        return;
      }
      onValueChange(next);
    },
    [onValueChange],
  );

  return (
    <ToggleGroup
      type="single"
      className={rowClass}
      aria-label={ariaLabel}
      value={value}
      onValueChange={handleSingleChange}
    >
      {options.map((opt) => (
        <ToggleGroup.Item
          key={opt.value}
          value={opt.value}
          className={chartCapsuleToggleItemClassName}
        >
          {opt.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup>
  );
}

function ChartCapsuleToggleMultiple({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  className,
  preventEmpty = false,
  isItemDisabled,
}: Omit<ChartCapsuleToggleMultipleProps, "mode">) {
  const rowClass = className ?? defaultToggleGroupRowClassName;
  const handleMultipleChange = useCallback(
    (vals: string[]) => {
      if (preventEmpty && vals.length === 0) {
        return;
      }
      onValueChange(vals);
    },
    [onValueChange, preventEmpty],
  );

  return (
    <ToggleGroup
      type="multiple"
      className={rowClass}
      aria-label={ariaLabel}
      value={[...value]}
      onValueChange={handleMultipleChange}
    >
      {options.map((opt) => (
        <ToggleGroup.Item
          key={opt.value}
          value={opt.value}
          className={chartCapsuleToggleItemClassName}
          disabled={isItemDisabled?.(opt.value, value) ?? false}
        >
          {opt.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup>
  );
}

export function ChartCapsuleToggle(props: ChartCapsuleToggleProps) {
  if (props.mode === "single") {
    const { mode: _single, ...rest } = props;
    void _single;
    return <ChartCapsuleToggleSingle {...rest} />;
  }
  const { mode: _multiple, ...rest } = props;
  void _multiple;
  return <ChartCapsuleToggleMultiple {...rest} />;
}
