/**
 * API/목 데이터에서 날짜 의미를 갖는 문자열 (`YYYY-MM-DD`, `YYYY/MM/DD` 등 혼재).
 * 구조적으로는 `string`과 동일합니다. 런타임 파싱은 `@/lib/date-string`의 `parseDateString`을 사용합니다.
 */
export type DateString = string;
