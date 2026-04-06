import { http, HttpResponse } from "msw";

import type { Campaign } from "@/types";

import { campaigns } from "../fixtures";
import { getMockCampaignsGetListBody } from "../lib/mock-campaigns-get-list";

export const campaignsHandlers = [
  http.get("/campaigns", ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(
      getMockCampaignsGetListBody(campaigns as Campaign[], url.searchParams),
    );
  }),
];
