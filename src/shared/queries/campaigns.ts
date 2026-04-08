import { queryOptions } from "@tanstack/react-query";

import { fetchCampaigns } from "@/shared/api/campaigns";
import {
  toCampaignQueryParams,
  type CampaignFilters,
} from "@/features/campaign-dashboard/model/campaign-filters";

export const campaignsQueryKeyBase = ["campaigns"] as const;

export function campaignsQueryOptions(filters: CampaignFilters) {
  const params = toCampaignQueryParams(filters);
  return queryOptions({
    queryKey: [...campaignsQueryKeyBase, params] as const,
    queryFn: () => fetchCampaigns(params),
  });
}
