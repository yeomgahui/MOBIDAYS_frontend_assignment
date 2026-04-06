import type { Campaign } from "@/types/campaign";

export async function fetchCampaigns(): Promise<Campaign[]> {
  const res = await fetch("/campaigns");
  if (!res.ok) {
    throw new Error(`Failed to fetch campaigns: ${res.status}`);
  }
  return (await res.json()) as Campaign[];
}
