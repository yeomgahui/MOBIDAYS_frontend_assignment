"use client";

import { useState } from "react";

import {
  DatePicker,
  type DateRange,
} from "@/components/common/DatePicker";

export function DatePickerSamples() {
  const [singleDate, setSingleDate] = useState<Date | undefined>();
  const [range, setRange] = useState<DateRange | undefined>();

  return (
    <section
      className="w-full max-w-full border border-zinc-200 rounded-lg p-4 dark:border-zinc-800"
      aria-label="DatePicker 샘플"
    >
      <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        DatePicker 샘플 (react-day-picker)
      </h2>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
        <div className="space-y-1">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">단일 선택</p>
          <DatePicker selected={singleDate} onSelect={setSingleDate} />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {singleDate
              ? `선택됨: ${singleDate.toISOString().slice(0, 10)}`
              : "선택된 날짜 없음"}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">기간 선택</p>
          <DatePicker mode="range" selected={range} onSelect={setRange} />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {range?.from
              ? `시작: ${range.from.toISOString().slice(0, 10)}${
                  range.to
                    ? ` · 끝: ${range.to.toISOString().slice(0, 10)}`
                    : " · 끝: (선택 중)"
                }`
              : "선택된 기간 없음"}
          </p>
        </div>
      </div>
    </section>
  );
}
