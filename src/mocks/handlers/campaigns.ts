import { http, HttpResponse } from "msw";

import { campaigns } from "../fixtures";

export const campaignsHandlers = [
  http.get("/campaigns", () => HttpResponse.json(campaigns)),
];
