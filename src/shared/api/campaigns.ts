import type { Campaign } from "@/shared/types";

export interface CreateCampaignRequest {
  name: string;
  platform: "Google" | "Meta" | "Naver";
  budget: number;
  spend: number;
  startDate: string;
  endDate: string;
}

export async function fetchCampaigns(
  queryParams: Record<string, string> = {},
): Promise<Campaign[]> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    if (value !== "") {
      search.set(key, value);
    }
  }
  const qs = search.toString();
  const url = qs.length > 0 ? `/campaigns?${qs}` : "/campaigns";
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch campaigns: ${res.status}`);
  }
  return (await res.json()) as Campaign[];
}

export async function createCampaign(
  body: CreateCampaignRequest,
): Promise<Campaign> {
  const res = await fetch("/campaigns", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = `캠페인 등록에 실패했습니다. (${res.status})`;
    try {
      const text = await res.text();
      if (text) {
        detail = text;
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return (await res.json()) as Campaign;
}
