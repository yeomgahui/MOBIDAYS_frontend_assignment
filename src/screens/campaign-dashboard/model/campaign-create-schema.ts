import { endOfMonth, format, isAfter, isValid, parse, startOfMonth } from "date-fns";
import { z } from "zod";

const PLATFORM_VALUES = ["Google", "Meta", "Naver"] as const;

const MIN_BUDGET = 100;
const MAX_AMOUNT = 1_000_000_000;

function parseYmd(value: string, ref: Date): Date | null {
  const d = parse(value.trim(), "yyyy-MM-dd", ref);
  return isValid(d) ? d : null;
}

export const campaignCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "캠페인명은 2자 이상 입력해 주세요.")
      .max(100, "캠페인명은 100자 이하여야 합니다."),
    platform: z.enum(PLATFORM_VALUES, {
      message: "플랫폼을 선택해 주세요.",
    }),
    budget: z.coerce
      .number({ error: "예산을 입력해 주세요." })
      .int("예산은 정수여야 합니다.")
      .min(MIN_BUDGET, `예산은 ${MIN_BUDGET.toLocaleString("ko-KR")}원 이상이어야 합니다.`)
      .max(MAX_AMOUNT, "예산이 너무 큽니다."),
    spend: z.coerce
      .number({ error: "집행 금액을 입력해 주세요." })
      .int("집행 금액은 정수여야 합니다.")
      .min(0, "집행 금액은 0 이상이어야 합니다.")
      .max(MAX_AMOUNT, "집행 금액이 너무 큽니다."),
    startDate: z.string().min(1, "시작일을 선택해 주세요."),
    endDate: z.string().min(1, "종료일을 선택해 주세요."),
  })
  .superRefine((data, ctx) => {
    const ref = new Date();
    const start = parseYmd(data.startDate, ref);
    const end = parseYmd(data.endDate, ref);
    if (!start) {
      ctx.addIssue({
        code: "custom",
        message: "시작일 형식이 올바르지 않습니다.",
        path: ["startDate"],
      });
    }
    if (!end) {
      ctx.addIssue({
        code: "custom",
        message: "종료일 형식이 올바르지 않습니다.",
        path: ["endDate"],
      });
    }
    if (start && end && !isAfter(end, start)) {
      ctx.addIssue({
        code: "custom",
        message: "종료일은 시작일보다 이후여야 합니다.",
        path: ["endDate"],
      });
    }
    if (data.spend > data.budget) {
      ctx.addIssue({
        code: "custom",
        message: "집행 금액은 예산을 초과할 수 없습니다.",
        path: ["spend"],
      });
    }
  });

export type CampaignCreateFormValues = z.infer<typeof campaignCreateSchema>;

export function getCampaignCreateDefaultValues(): CampaignCreateFormValues {
  const now = new Date();
  return {
    name: "",
    platform: "Google",
    budget: 100,
    spend: 0,
    startDate: format(startOfMonth(now), "yyyy-MM-dd"),
    endDate: format(endOfMonth(now), "yyyy-MM-dd"),
  };
}
