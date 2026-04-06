/** 일별 행 기준 파생 비율·ROAS (저장 필드와 분리) */
export interface DailyStatMetrics {
  ctr: number;
  cpc: number;
  cvr: number;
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
