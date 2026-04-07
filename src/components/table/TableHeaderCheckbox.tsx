"use client";

import { useEffect, useRef } from "react";

export type TableHeaderCheckboxState =
  | "checked"
  | "indeterminate"
  | "unchecked";

export interface TableHeaderCheckboxProps {
  state: TableHeaderCheckboxState;
  onChange: () => void;
  ariaLabel: string;
}

export function TableHeaderCheckbox({
  state,
  onChange,
  ariaLabel,
}: TableHeaderCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) {
      el.indeterminate = state === "indeterminate";
    }
  }, [state]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className="size-4 rounded border-zinc-400 accent-zinc-900 dark:border-zinc-500 dark:accent-zinc-100"
      checked={state === "checked"}
      onChange={onChange}
      aria-label={ariaLabel}
    />
  );
}
