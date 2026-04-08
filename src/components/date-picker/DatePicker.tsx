"use client";

import "react-day-picker/style.css";

import type { DatePickerProps } from "./date-picker-types";
import { DatePickerRangeView } from "./DatePickerRangeView";
import { DatePickerSingleView } from "./DatePickerSingleView";

export type { DateRange } from "react-day-picker";
export type {
  DatePickerProps,
  DatePickerRangeProps,
  DatePickerSingleProps,
} from "./date-picker-types";

export function DatePicker(props: DatePickerProps) {
  if (props.mode === "range") {
    return <DatePickerRangeView {...props} />;
  }
  return <DatePickerSingleView {...props} />;
}
