import type { DailyStat } from "@/shared/types";

export async function fetchDailyStats(
  queryParams: Record<string, string> = {},
): Promise<DailyStat[]> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    if (value !== "") {
      search.set(key, value);
    }
  }
  const qs = search.toString();
  const url = qs.length > 0 ? `/daily_stats?${qs}` : "/daily_stats";
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch daily stats: ${res.status}`);
  }
  return (await res.json()) as DailyStat[];
}
