/** CTR(%) 셀 표시 — 테이블·랭킹 차트 공통 */
export function formatCtrCell(ctr: number | null): string {
  if (ctr === null) {
    return "—";
  }
  return `${ctr.toFixed(2)}%`;
}

/** CPC(원) 셀 표시 — 테이블·랭킹 차트 공통 */
export function formatCpcWonCell(cpc: number | null): string {
  if (cpc === null) {
    return "—";
  }
  return `${Math.round(cpc).toLocaleString("ko-KR")}원`;
}

/** ROAS(%) 셀 표시 — 테이블·랭킹 차트 공통 */
export function formatRoasPercentCell(roas: number | null): string {
  if (roas === null) {
    return "—";
  }
  return `${roas.toFixed(2)}%`;
}
