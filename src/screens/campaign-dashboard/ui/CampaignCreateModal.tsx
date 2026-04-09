"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback } from "react";
import type { Resolver } from "react-hook-form";
import { useForm } from "react-hook-form";

import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalTitle,
} from "@/shared/ui/modal";
import { useCreateCampaignMutation } from "@/screens/campaign-dashboard/queries/campaign-mutations";

import {
  campaignCreateSchema,
  getCampaignCreateDefaultValues,
  type CampaignCreateFormValues,
} from "../model/campaign-create-schema";

import { CampaignCreateFormFields } from "../ui/CampaignCreateFormFields";

export interface CampaignCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function toCreateRequest(values: CampaignCreateFormValues) {
  return {
    name: values.name.trim(),
    platform: values.platform,
    budget: values.budget,
    spend: values.spend,
    startDate: values.startDate,
    endDate: values.endDate,
  };
}

export function CampaignCreateModal({
  open,
  onOpenChange,
}: CampaignCreateModalProps) {
  const mutation = useCreateCampaignMutation();

  const form = useForm<CampaignCreateFormValues>({
    resolver: zodResolver(
      campaignCreateSchema,
    ) as Resolver<CampaignCreateFormValues>,
    defaultValues: getCampaignCreateDefaultValues(),
    mode: "onTouched",
  });

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        form.reset(getCampaignCreateDefaultValues());
        mutation.reset();
      }
      onOpenChange(next);
    },
    [form, mutation, onOpenChange],
  );

  const handleSubmit = form.handleSubmit((values) => {
    mutation.mutate(toCreateRequest(values), {
      onSuccess: () => {
        form.reset(getCampaignCreateDefaultValues());
        onOpenChange(false);
      },
    });
  });

  const isPending = mutation.isPending;
  const mutationError =
    mutation.error instanceof Error ? mutation.error.message : null;

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent
        onPointerDownOutside={(e) => {
          if (isPending) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          if (isPending) {
            e.preventDefault();
          }
        }}
      >
        <div className="flex flex-col gap-1 pr-8">
          <ModalTitle>캠페인 등록</ModalTitle>
          <ModalDescription>
            필수 정보를 입력한 뒤 등록하면 목록에 반영됩니다.
          </ModalDescription>
        </div>

        <ModalClose asChild>
          <button
            type="button"
            disabled={isPending}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 disabled:pointer-events-none dark:ring-offset-zinc-950 dark:focus:ring-zinc-600"
            aria-label="닫기"
          >
            <span aria-hidden className="text-lg leading-none text-zinc-500">
              ×
            </span>
          </button>
        </ModalClose>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          {mutationError ? (
            <p
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              role="alert"
            >
              {mutationError}
            </p>
          ) : null}

          <CampaignCreateFormFields
            control={form.control}
            setValue={form.setValue}
            register={form.register}
            errors={form.formState.errors}
            disabled={isPending}
          />

          <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <ModalClose asChild>
              <button
                type="button"
                disabled={isPending}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                취소
              </button>
            </ModalClose>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isPending ? "등록 중…" : "등록"}
            </button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
