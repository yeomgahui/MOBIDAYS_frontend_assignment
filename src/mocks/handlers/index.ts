import { campaignsHandlers } from "./campaigns";
import { dailyStatsHandlers } from "./daily-stats";

export const handlers = [...campaignsHandlers, ...dailyStatsHandlers];
