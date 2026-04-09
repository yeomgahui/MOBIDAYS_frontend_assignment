import { http, HttpResponse } from "msw";

import { dailyStats } from "../fixtures";

export const dailyStatsHandlers = [
  http.get("/daily_stats", ({ request }) => {
    const url = new URL(request.url);
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    let rows = dailyStats;
    if (from != null && from !== "") {
      rows = rows.filter((r) => r.date >= from);
    }
    if (to != null && to !== "") {
      rows = rows.filter((r) => r.date <= to);
    }
    return HttpResponse.json(rows);
  }),
];
