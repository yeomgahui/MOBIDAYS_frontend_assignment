import type { DateString } from "./date-string";

export type CampaignStatus =
  | "active"
  | "ended"
  | "paused"
  | "running"
  | "stopped";

/**
 * `Campaign.platform`은 표기 혼재를 그대로 담으므로 `string`이며,
 * 좁은 유니온이 필요하면 별도 정규화 레이어에서 매핑합니다.
 */
export const CAMPAIGN_PLATFORMS_KNOWN = [
  "Facebook",
  "Google",
  "Meta",
  "Naver",
  "facebook",
  "네이버",
] as const;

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

/** MSW/JSON 응답과 동일 계약 — 별칭으로 경계만 표현 */
export type CampaignDto = Campaign;
