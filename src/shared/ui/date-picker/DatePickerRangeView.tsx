import { useState } from "react";
import { ko } from "date-fns/locale";
import { DayPicker, type DateRange } from "react-day-picker";

import type { DatePickerRangeProps } from "./date-picker-types";
import { formatRangeLabel } from "./date-picker-format";
import { DatePickerPopoverShell } from "./DatePickerPopoverShell";

export function DatePickerRangeView(props: DatePickerRangeProps) {
  const {
    selected,
    onSelect,
    placeholder = "기간 선택",
    locale = ko,
    closeOnSelect = false,
    disabled = false,
    startMonth,
    endMonth,
    weekStartsOn,
    disabledDays,
    className,
    triggerClassName,
    calendarClassName,
  } = props;

  const [open, setOpen] = useState(false);
  const label = formatRangeLabel(selected, locale);

  function handleRangeSelect(next: DateRange | undefined) {
    onSelect?.(next);
    if (closeOnSelect && next?.from && next.to) {
      setOpen(false);
    }
  }

  return (
    <DatePickerPopoverShell
      label={label}
      placeholder={placeholder}
      disabled={disabled}
      open={open}
      onOpenChange={setOpen}
      className={className}
      triggerClassName={triggerClassName}
      calendarClassName={calendarClassName}
    >
      <DayPicker
        mode="range"
        selected={selected}
        onSelect={handleRangeSelect}
        locale={locale}
        startMonth={startMonth}
        endMonth={endMonth}
        weekStartsOn={weekStartsOn}
        disabled={disabledDays}
      />
    </DatePickerPopoverShell>
  );
}
