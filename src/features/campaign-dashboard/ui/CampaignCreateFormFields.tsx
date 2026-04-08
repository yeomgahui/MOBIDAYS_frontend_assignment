"use client";

import { format, isValid, parse } from "date-fns";
import { useMemo } from "react";

import {
  DatePicker,
  type DateRange,
} from "@/components/common/date-picker";
import type {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import {
  defaultToggleGroupRowClassName,
  ToggleGroup,
  ToggleItem,
} from "@/components/common/toggle-group";

import {
  CAMPAIGN_FILTER_PLATFORMS,
  type CampaignFilterPlatform,
} from "../model/campaign-filters";
import type { CampaignCreateFormValues } from "../model/campaign-create-schema";

const INPUT_CLASS =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400 dark:focus:ring-zinc-400";

const LABEL_CLASS = "text-xs font-medium text-zinc-600 dark:text-zinc-400";

const DATE_PICKER_WRAP_CLASS = "mt-1 w-full min-w-0";

function parseYmdOrUndefined(value: string): Date | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  const d = parse(trimmed, "yyyy-MM-dd", new Date());
  return isValid(d) ? d : undefined;
}

export interface CampaignCreateFormFieldsProps {
  control: Control<CampaignCreateFormValues>;
  setValue: UseFormSetValue<CampaignCreateFormValues>;
  register: UseFormRegister<CampaignCreateFormValues>;
  errors: FieldErrors<CampaignCreateFormValues>;
  disabled?: boolean;
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
      {message}
    </p>
  );
}

export function CampaignCreateFormFields({
  control,
  setValue,
  register,
  errors,
  disabled = false,
}: CampaignCreateFormFieldsProps) {
  const watchStart = useWatch({ control, name: "startDate" });
  const watchEnd = useWatch({ control, name: "endDate" });

  const rangeSelected = useMemo((): DateRange | undefined => {
    const from = parseYmdOrUndefined(watchStart ?? "");
    const to = parseYmdOrUndefined(watchEnd ?? "");
    if (!from && !to) {
      return undefined;
    }
    return { from, to };
  }, [watchStart, watchEnd]);

  const handleRangeSelect = (next: DateRange | undefined) => {
    const validateOpts = { shouldValidate: true, shouldDirty: true };
    if (!next?.from) {
      setValue("startDate", "", validateOpts);
      setValue("endDate", "", validateOpts);
      return;
    }
    setValue("startDate", format(next.from, "yyyy-MM-dd"), validateOpts);
    setValue(
      "endDate",
      next.to ? format(next.to, "yyyy-MM-dd") : "",
      validateOpts,
    );
  };

  const periodErrorMessage =
    errors.startDate?.message ?? errors.endDate?.message;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="campaign-create-name" className={LABEL_CLASS}>
          캠페인명
        </label>
        <input
          id="campaign-create-name"
          type="text"
          autoComplete="off"
          disabled={disabled}
          aria-invalid={errors.name ? "true" : undefined}
          className={INPUT_CLASS}
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="sm:col-span-2">
        <span className={LABEL_CLASS}>플랫폼</span>
        <Controller
          name="platform"
          control={control}
          render={({ field }) => (
            <ToggleGroup
              type="single"
              value={field.value}
              onValueChange={(next) => {
                if (next) {
                  field.onChange(next as CampaignFilterPlatform);
                }
              }}
              disabled={disabled}
              className={[defaultToggleGroupRowClassName, "mt-1"].join(" ")}
              aria-label="광고 플랫폼"
            >
              {CAMPAIGN_FILTER_PLATFORMS.map((p) => (
                <ToggleItem key={p} value={p}>
                  {p}
                </ToggleItem>
              ))}
            </ToggleGroup>
          )}
        />
        <FieldError message={errors.platform?.message} />
      </div>

      <div>
        <label htmlFor="campaign-create-budget" className={LABEL_CLASS}>
          예산 (원)
        </label>
        <input
          id="campaign-create-budget"
          type="number"
          min={100}
          step={1}
          disabled={disabled}
          aria-invalid={errors.budget ? "true" : undefined}
          className={INPUT_CLASS}
          {...register("budget", { valueAsNumber: true })}
        />
        <FieldError message={errors.budget?.message} />
      </div>

      <div>
        <label htmlFor="campaign-create-spend" className={LABEL_CLASS}>
          집행 금액 (원)
        </label>
        <input
          id="campaign-create-spend"
          type="number"
          min={0}
          step={1}
          disabled={disabled}
          aria-invalid={errors.spend ? "true" : undefined}
          className={INPUT_CLASS}
          {...register("spend", { valueAsNumber: true })}
        />
        <FieldError message={errors.spend?.message} />
      </div>

      <div className="sm:col-span-2">
        <span className={LABEL_CLASS}>실행 기간</span>
        <DatePicker
          mode="range"
          selected={rangeSelected}
          onSelect={handleRangeSelect}
          placeholder="기간 선택"
          disabled={disabled}
          closeOnSelect={false}
          className={DATE_PICKER_WRAP_CLASS}
          triggerClassName="w-full min-w-0 justify-between"
        />
        <FieldError message={periodErrorMessage} />
      </div>
    </div>
  );
}
