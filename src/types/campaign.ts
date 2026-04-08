import type { DateString } from "./date-string";

export type CampaignStatus =
  | "active"
  | "ended"
  | "paused"
  | "running"
  | "stopped";

export interface Campaign {
  id: string;
  name: string | null;
  status: CampaignStatus;
  platform: string;
  budget: number | null;
  /** 신규 등록 등에서만 채워질 수 있는 선택 필드(목·MSW) */
  spent?: number | null;
  /** API/목 JSON에 `null`이 올 수 있음 */
  startDate: DateString | null;
  endDate: DateString | null;
}
