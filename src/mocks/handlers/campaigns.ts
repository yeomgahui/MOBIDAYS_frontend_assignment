import { format, isValid, parse } from "date-fns";
import { http, HttpResponse } from "msw";

import type { CreateCampaignRequest } from "@/shared/api/campaigns";
import type { Campaign } from "@/shared/types";

import { campaigns as campaignsSeed } from "../fixtures";
import { getMockCampaignsGetListBody } from "../lib/mock-campaigns-get-list";

const sessionCampaigns: Campaign[] = structuredClone(
  campaignsSeed as Campaign[],
);

function normalizeYmd(raw: string): string {
  const trimmed = raw.trim().replace(/\//g, "-");
  const d = parse(trimmed, "yyyy-MM-dd", new Date());
  if (!isValid(d)) {
    return trimmed;
  }
  return format(d, "yyyy-MM-dd");
}

export const campaignsHandlers = [
  http.get("/campaigns", ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(
      getMockCampaignsGetListBody(sessionCampaigns, url.searchParams),
    );
  }),
  http.post("/campaigns", async ({ request }) => {
    let body: CreateCampaignRequest;
    try {
      body = (await request.json()) as CreateCampaignRequest;
    } catch {
      return HttpResponse.json({ message: "잘못된 요청 본문입니다." }, {
        status: 400,
      });
    }

    const id = `CMP-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const campaign: Campaign = {
      id,
      name: body.name.trim(),
      status: "active",
      platform: body.platform,
      budget: body.budget,
      spent: body.spend,
      startDate: normalizeYmd(body.startDate),
      endDate: normalizeYmd(body.endDate),
    };
    sessionCampaigns.push(campaign);
    return HttpResponse.json(campaign, { status: 201 });
  }),
];
