import { http, HttpResponse } from "msw";

import { dailyStats } from "../fixtures";

export const dailyStatsHandlers = [
  http.get("/daily_stats", () => HttpResponse.json(dailyStats)),
];
