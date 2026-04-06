"use client";

import {
  useId,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Locale } from "date-fns";
import {
  DayPicker,
  type DateRange,
  type Matcher,
} from "react-day-picker";

import "react-day-picker/style.css";

export type { DateRange };

const DATE_FORMAT = "yyyy.MM.dd";

interface DatePickerBaseProps {
  className?: string;
  triggerClassName?: string;
  calendarClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  /**
   * 단일 선택 시 기본 true. 범위 모드에서는 기본 false(시작·끝을 고른 뒤에도 열린 채로 둠).
   * true이면 from·to가 모두 있을 때 닫힙니다.
   */
  closeOnSelect?: boolean;
  locale?: Locale;
  startMonth?: Date;
  endMonth?: Date;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  disabledDays?: Matcher | Matcher[];
}

export interface DatePickerSingleProps extends DatePickerBaseProps {
  mode?: "single";
  selected?: Date | undefined;
  onSelect?: (date: Date | undefined) => void;
}

export interface DatePickerRangeProps extends DatePickerBaseProps {
  mode: "range";
  selected?: DateRange | undefined;
  onSelect?: (range: DateRange | undefined) => void;
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

function formatSingleLabel(
  date: Date | undefined,
  locale: Locale,
): string {
  if (!date) {
    return "";
  }
  return format(date, DATE_FORMAT, { locale });
}

function formatRangeLabel(
  range: DateRange | undefined,
  locale: Locale,
): string {
  if (!range?.from) {
    return "";
  }
  const fromLabel = format(range.from, DATE_FORMAT, { locale });
  if (!range.to) {
    return `${fromLabel} ~ …`;
  }
  return `${fromLabel} ~ ${format(range.to, DATE_FORMAT, { locale })}`;
}

interface DatePickerPopoverShellProps {
  label: string;
  placeholder: string;
  disabled: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerClassName?: string;
  calendarClassName?: string;
  className?: string;
  children: ReactNode;
}

function DatePickerPopoverShell({
  label,
  placeholder,
  disabled,
  open,
  onOpenChange,
  triggerClassName,
  calendarClassName,
  className,
  children,
}: DatePickerPopoverShellProps) {
  const triggerId = useId();
  const listboxId = useId();

  function handleToggle() {
    if (disabled) {
      return;
    }
    onOpenChange(!open);
  }

  function handleBackdropPointerDown() {
    onOpenChange(false);
  }

  function handlePanelPointerDown(event: ReactPointerEvent) {
    event.stopPropagation();
  }

  return (
    <div className={className ?? "relative inline-block text-left"}>
      {open ? (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          className="fixed inset-0 z-40 cursor-default bg-transparent"
          onPointerDown={handleBackdropPointerDown}
        />
      ) : null}

      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={handleToggle}
        className={
          triggerClassName ??
          "inline-flex min-w-[10.5rem] items-center justify-between gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-left text-sm text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        }
      >
        <span className={label ? "text-zinc-800 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-500"}>
          {label || placeholder}
        </span>
        <span aria-hidden className="text-zinc-400 dark:text-zinc-500">
          ▾
        </span>
      </button>

      {open ? (
        <div
          id={listboxId}
          role="dialog"
          aria-labelledby={triggerId}
          onPointerDown={handlePanelPointerDown}
          className={
            calendarClassName ??
            "absolute left-0 z-50 mt-2 w-max rounded-lg border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-950 [&_.rdp-root]:[--rdp-accent-color:#27272a] dark:[&_.rdp-root]:[--rdp-accent-color:#e4e4e7] [&_.rdp-root]:[--rdp-accent-background-color:#f4f4f5] dark:[&_.rdp-root]:[--rdp-accent-background-color:#3f3f46]"
          }
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

function DatePickerSingleView(props: DatePickerSingleProps) {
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

function DatePickerRangeView(props: DatePickerRangeProps) {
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

export function DatePicker(props: DatePickerProps) {
  if (props.mode === "range") {
    return <DatePickerRangeView {...props} />;
  }
  return <DatePickerSingleView {...props} />;
}
