import { format } from "date-fns";
import type { Locale } from "date-fns";
import type { DateRange } from "react-day-picker";

const DATE_FORMAT = "yyyy.MM.dd";

export function formatSingleLabel(
  date: Date | undefined,
  locale: Locale,
): string {
  if (!date) {
    return "";
  }
  return format(date, DATE_FORMAT, { locale });
}

export function formatRangeLabel(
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
