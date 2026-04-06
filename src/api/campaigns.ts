import type { Campaign } from "@/types";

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
