import type { DailyStat } from "@/types";

export async function fetchDailyStats(): Promise<DailyStat[]> {
  const res = await fetch("/daily_stats");
  if (!res.ok) {
    throw new Error(`Failed to fetch daily stats: ${res.status}`);
  }
  return (await res.json()) as DailyStat[];
}
