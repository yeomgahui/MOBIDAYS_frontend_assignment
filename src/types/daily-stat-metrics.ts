/** 일별·집계 행 기준 파생 지표(명세 2.3: 합산 데이터 기준 실시간 계산) */
export interface DailyStatMetrics {
  /**
   * CTR (%): (총 클릭 / 총 노출) × 100.
   * 노출 0이면 분모 없음 → null.
   */
  ctr: number | null;
  /**
   * CPC (원): 총 집행 비용 / 총 클릭.
   * 클릭 0이면 null.
   */
  cpc: number | null;
  /** 전환율(비율). 클릭 0이면 null. */
  cvr: number | null;
  /**
   * ROAS (%): (총 전환 가치 / 총 집행 비용) × 100.
   * 집행 비용 0이거나 전환 가치 합을 계산할 수 없으면 null.
   */
  roas: number | null;
}

/** 캠페인 기간 등 여러 `DailyStat`의 합산 원시치 */
export interface AggregatedCampaignMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  /** 일별 `conversionsValue`가 모두 null이면 null, 그 외에는 합계 */
  conversionsValueSum: number | null;
}

export interface AggregateCampaignMetricsResult {
  totals: AggregatedCampaignMetrics;
  metrics: DailyStatMetrics;
}
