"use client";

import { useMemo } from "react";
import {
  parseAsArrayOf,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";

import {
  CAMPAIGN_FILTER_PLATFORMS,
  CAMPAIGN_FILTER_STATUSES,
  createDefaultCampaignFilters,
  type CampaignFilters,
} from "../model/campaign-filters";
import { parseAsLocalYmd } from "../model/campaign-filter-parsers";

const filterQueryUrlKeys = {
  execFrom: "from",
  execTo: "to",
  status: "status",
  platform: "platform",
} as const;

export function useCampaignFilters(): {
  filters: CampaignFilters;
  setFilters: (next: CampaignFilters) => void;
  resetFilters: () => void;
} {
  const mountDefaults = useMemo(() => createDefaultCampaignFilters(), []);

  const statusItemParser = useMemo(
    () => parseAsStringLiteral([...CAMPAIGN_FILTER_STATUSES]),
    [],
  );

  const platformItemParser = useMemo(
    () => parseAsStringLiteral([...CAMPAIGN_FILTER_PLATFORMS]),
    [],
  );

  const [raw, setRaw] = useQueryStates(
    {
      execFrom: parseAsLocalYmd.withDefault(mountDefaults.executionRange!.from),
      execTo: parseAsLocalYmd.withDefault(mountDefaults.executionRange!.to),
      status: parseAsArrayOf(statusItemParser, ",").withDefault([]),
      platform: parseAsArrayOf(platformItemParser, ",").withDefault([]),
    },
    {
      urlKeys: filterQueryUrlKeys,
      history: "replace",
      shallow: true,
    },
  );

  const filters: CampaignFilters = useMemo(() => {
    const range =
      raw.execFrom && raw.execTo
        ? { from: raw.execFrom, to: raw.execTo }
        : undefined;
    return {
      executionRange: range,
      statuses: raw.status,
      platforms: raw.platform,
    };
  }, [raw.execFrom, raw.execTo, raw.status, raw.platform]);

  function setFilters(next: CampaignFilters) {
    const nextDefaults = createDefaultCampaignFilters();
    void setRaw({
      execFrom: next.executionRange?.from ?? nextDefaults.executionRange!.from,
      execTo: next.executionRange?.to ?? nextDefaults.executionRange!.to,
      status: next.statuses.length > 0 ? next.statuses : [],
      platform: next.platforms.length > 0 ? next.platforms : [],
    });
  }

  function resetFilters() {
    setFilters(createDefaultCampaignFilters());
  }

  return { filters, setFilters, resetFilters };
}
