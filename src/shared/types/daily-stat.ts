import type { DateString } from "./date-string";

export interface DailyStat {
  id: string;
  campaignId: string;
  date: DateString;
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  conversionsValue: number | null;
}
