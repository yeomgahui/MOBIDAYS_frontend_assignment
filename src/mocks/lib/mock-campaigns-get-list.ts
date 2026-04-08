import { format, parse } from "date-fns";

import type { Campaign } from "@/shared/types";
import type { DateString } from "@/shared/types/date-string";

/** `GET /campaigns` mock — 쿼리 ↔ 로컬 필터 (API 규약과 features 모델과 동일하게 유지) */
const MOCK_STATUSES = ["active", "paused", "ended"] as const;
type MockStatus = (typeof MOCK_STATUSES)[number];

const MOCK_PLATFORMS = ["Google", "Meta", "Naver"] as const;
type MockPlatform = (typeof MOCK_PLATFORMS)[number];

interface MockCampaignListFilters {
  executionRange: { from: Date; to: Date } | undefined;
  statuses: MockStatus[];
  platforms: MockPlatform[];
}

const OPEN_ENDED_CAMPAIGN_END = "9999-12-31";

const PLATFORM_NORMALIZE: Record<string, MockPlatform> = {
  Google: "Google",
  Meta: "Meta",
  Naver: "Naver",
  Facebook: "Meta",
  facebook: "Meta",
  네이버: "Naver",
};

function normalizePlatform(raw: string): MockPlatform | null {
  return PLATFORM_NORMALIZE[raw] ?? null;
}

function toComparableYmd(value: DateString | null | undefined): string | null {
  if (value == null || typeof value !== "string") {
    return null;
  }
  const normalized = value.trim().replace(/\//g, "-");
  if (!normalized) {
    return null;
  }
  return normalized;
}

function filterBoundsYmd(
  range: NonNullable<MockCampaignListFilters["executionRange"]>,
): { start: string; end: string } {
  return {
    start: format(range.from, "yyyy-MM-dd"),
    end: format(range.to, "yyyy-MM-dd"),
  };
}

function rangesOverlapInclusive(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}

function campaignOverlapsFilterRange(
  campaign: Campaign,
  filterRange: NonNullable<MockCampaignListFilters["executionRange"]>,
): boolean {
  const { start: f0, end: f1 } = filterBoundsYmd(filterRange);
  const c0 = toComparableYmd(campaign.startDate);
  if (!c0) {
    return false;
  }
  const endRaw = toComparableYmd(campaign.endDate);
  const c1 = endRaw ?? OPEN_ENDED_CAMPAIGN_END;
  return rangesOverlapInclusive(c0, c1, f0, f1);
}

function matchesStatusFilter(
  status: Campaign["status"],
  selected: MockStatus[],
): boolean {
  if (selected.length === 0) {
    return true;
  }
  return selected.some((s) => s === status);
}

function matchesPlatformFilter(
  platform: string,
  selected: MockPlatform[],
): boolean {
  if (selected.length === 0) {
    return true;
  }
  const normalized = normalizePlatform(platform);
  if (!normalized) {
    return false;
  }
  return selected.includes(normalized);
}

function parseFiltersFromSearchParams(
  searchParams: URLSearchParams,
): MockCampaignListFilters {
  const fromRaw = searchParams.get("from");
  const toRaw = searchParams.get("to");
  const statusRaw = searchParams.get("status");
  const platformRaw = searchParams.get("platform");

  const executionRange =
    fromRaw && toRaw
      ? {
          from: parse(fromRaw, "yyyy-MM-dd", new Date()),
          to: parse(toRaw, "yyyy-MM-dd", new Date()),
        }
      : undefined;

  const statuses: MockStatus[] = [];
  if (statusRaw) {
    for (const part of statusRaw.split(",")) {
      const s = part.trim();
      if ((MOCK_STATUSES as readonly string[]).includes(s)) {
        statuses.push(s as MockStatus);
      }
    }
  }

  const platforms: MockPlatform[] = [];
  if (platformRaw) {
    for (const part of platformRaw.split(",")) {
      const p = part.trim();
      if ((MOCK_PLATFORMS as readonly string[]).includes(p)) {
        platforms.push(p as MockPlatform);
      }
    }
  }

  return {
    executionRange,
    statuses,
    platforms,
  };
}

function filterCampaignsForMock(
  list: Campaign[],
  filters: MockCampaignListFilters,
): Campaign[] {
  return list.filter((c) => {
    if (!matchesStatusFilter(c.status, filters.statuses)) {
      return false;
    }
    if (!matchesPlatformFilter(c.platform, filters.platforms)) {
      return false;
    }
    if (filters.executionRange?.from && filters.executionRange.to) {
      if (!campaignOverlapsFilterRange(c, filters.executionRange)) {
        return false;
      }
    }
    return true;
  });
}

export function getMockCampaignsGetListBody(
  allCampaigns: Campaign[],
  searchParams: URLSearchParams,
): Campaign[] {
  const filters = parseFiltersFromSearchParams(searchParams);
  return filterCampaignsForMock(allCampaigns, filters);
}
