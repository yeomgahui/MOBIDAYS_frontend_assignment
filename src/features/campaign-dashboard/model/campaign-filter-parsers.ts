import { createParser } from "nuqs";
import { format, isMatch, isValid, parse } from "date-fns";

/**
 * URL에는 타임존 없이 `YYYY-MM-DD`만 둡니다(로컬 달력 한 날짜).
 * `parse(..., 'yyyy-MM-dd', ...)`로 DatePicker와 동일한 로컬 달력 의미를 유지합니다.
 *
 * 다중 필터(status, platform)는 nuqs `parseAsArrayOf` + `withDefault([])`로 다루며,
 * 빈 배열은 기본값과 동일하므로 URL에서 해당 쿼리 키가 생략됩니다(= 전체).
 */
function serializeLocalYmd(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

function parseLocalYmd(value: string): Date | null {
  if (!isMatch(value, "yyyy-MM-dd")) {
    return null;
  }
  const dt = parse(value, "yyyy-MM-dd", new Date());
  return isValid(dt) ? dt : null;
}

export const parseAsLocalYmd = createParser({
  parse: parseLocalYmd,
  serialize: serializeLocalYmd,
  eq: (a, b) => serializeLocalYmd(a) === serializeLocalYmd(b),
});
