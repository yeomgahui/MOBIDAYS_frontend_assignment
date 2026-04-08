import {
  useId,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import {
  defaultDatePickerCalendarClassName,
  defaultDatePickerTriggerClassName,
} from "./date-picker-styles";

function mergeTriggerClassName(override?: string): string {
  return [defaultDatePickerTriggerClassName, override ?? ""]
    .filter(Boolean)
    .join(" ");
}

export interface DatePickerPopoverShellProps {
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

export function DatePickerPopoverShell({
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

  function handlePanelPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
  }

  return (
    <div
      className={["relative inline-block min-w-0 text-left", className ?? ""]
        .filter(Boolean)
        .join(" ")}
    >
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
        className={mergeTriggerClassName(triggerClassName)}
      >
        <span
          className={
            label
              ? "text-zinc-800 dark:text-zinc-100"
              : "text-zinc-400 dark:text-zinc-500"
          }
        >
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
          className={calendarClassName ?? defaultDatePickerCalendarClassName}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
