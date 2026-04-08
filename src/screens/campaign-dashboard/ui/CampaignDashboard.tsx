"use client";

import { useCallback, useMemo, useState } from "react";

import {
  createDefaultCampaignFilters,
  type CampaignFilterPlatform,
  type CampaignFilterStatus,
} from "../model/campaign-filters";
import { useCampaignFilters } from "../hooks/use-campaign-filters";
import { CampaignCreateModal } from "./CampaignCreateModal";
import { CampaignDailyTrendChart } from "./CampaignDailyTrendChart";
import { CampaignFilterBar } from "./CampaignFilterBar";
import { CampaignManagementTable } from "./CampaignManagementTable";
import { CampaignPlatformDonutChart } from "./CampaignPlatformDonutChart";
import { CampaignTop3RankingBarChart } from "./CampaignTop3RankingBarChart";

export function CampaignDashboard() {
  const { filters, setFilters, resetFilters } = useCampaignFilters();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fallbackRange = useMemo(
    () => createDefaultCampaignFilters().executionRange!,
    [],
  );

  const committedRange = filters.executionRange ?? fallbackRange;

  const handleCommittedRangeChange = useCallback(
    (range: { from: Date; to: Date }) => {
      setFilters({ ...filters, executionRange: range });
    },
    [filters, setFilters],
  );

  const handleStatusesChange = useCallback(
    (statuses: CampaignFilterStatus[]) => {
      setFilters({ ...filters, statuses });
    },
    [filters, setFilters],
  );

  const handlePlatformsChange = useCallback(
    (platforms: CampaignFilterPlatform[]) => {
      setFilters({ ...filters, platforms });
    },
    [filters, setFilters],
  );

  const handleReset = useCallback(() => {
    resetFilters();
  }, [resetFilters]);

  const handleRegisterClick = useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  return (
    <div className="flex w-full flex-col gap-6">
      <CampaignFilterBar
        committedRange={committedRange}
        statuses={filters.statuses}
        platforms={filters.platforms}
        onCommittedRangeChange={handleCommittedRangeChange}
        onStatusesChange={handleStatusesChange}
        onPlatformsChange={handlePlatformsChange}
        onReset={handleReset}
        onRegisterClick={handleRegisterClick}
      />

      <CampaignCreateModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />

      <CampaignManagementTable />


      <CampaignDailyTrendChart />

      <CampaignTop3RankingBarChart />

      <CampaignPlatformDonutChart />
    </div>
  );
}
