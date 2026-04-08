import { useState } from "react";
import { ko } from "date-fns/locale";
import { DayPicker } from "react-day-picker";

import type { DatePickerSingleProps } from "./date-picker-types";
import { formatSingleLabel } from "./date-picker-format";
import { DatePickerPopoverShell } from "./DatePickerPopoverShell";

export function DatePickerSingleView(props: DatePickerSingleProps) {
  const {
    selected,
    onSelect,
    placeholder = "날짜 선택",
    locale = ko,
    closeOnSelect = true,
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
  const label = formatSingleLabel(selected, locale);

  function handleDaySelect(next: Date | undefined) {
    onSelect?.(next);
    if (closeOnSelect) {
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
        mode="single"
        selected={selected}
        onSelect={handleDaySelect}
        locale={locale}
        startMonth={startMonth}
        endMonth={endMonth}
        weekStartsOn={weekStartsOn}
        disabled={disabledDays}
      />
    </DatePickerPopoverShell>
  );
}
