"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createCampaign, type CreateCampaignRequest } from "@/shared/api/campaigns";

import { campaignsQueryKeyBase } from "./campaigns";

export function useCreateCampaignMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCampaignRequest) => createCampaign(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [...campaignsQueryKeyBase] });
    },
  });
}
