import type { DateString } from "@/shared/types/date-string";

/**
 * `YYYY-MM-DD` 또는 `YYYY/MM/DD` 형식을 UTC 자정 기준 `Date`로 파싱합니다.
 * 잘못된 값이면 `null`을 반환합니다.
 */
export function parseDateString(value: DateString): Date | null {
  const normalized = value.trim().replace(/\//g, "-");
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(normalized);
  if (!match) {
    return null;
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return null;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}
