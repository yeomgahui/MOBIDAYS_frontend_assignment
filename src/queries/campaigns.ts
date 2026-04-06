import { queryOptions } from "@tanstack/react-query";

import { fetchCampaigns } from "@/api/campaigns";

export const campaignsQueryKey = ["campaigns"] as const;

export const campaignsQueryOptions = queryOptions({
  queryKey: campaignsQueryKey,
  queryFn: fetchCampaigns,
});
