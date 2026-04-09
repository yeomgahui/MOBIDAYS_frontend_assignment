import type { Locale } from "date-fns";
import type { DateRange, Matcher } from "react-day-picker";

interface DatePickerBaseProps {
  className?: string;
  triggerClassName?: string;
  calendarClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  /**
   * 단일 선택 시 기본 true. 범위 모드에서는 기본 false(시작·끝을 고른 뒤에도 열린 채로 둠).
   * true이면 from·to가 모두 있을 때 닫힙니다.
   */
  closeOnSelect?: boolean;
  locale?: Locale;
  startMonth?: Date;
  endMonth?: Date;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  disabledDays?: Matcher | Matcher[];
}

export interface DatePickerSingleProps extends DatePickerBaseProps {
  mode?: "single";
  selected?: Date | undefined;
  onSelect?: (date: Date | undefined) => void;
}

export interface DatePickerRangeProps extends DatePickerBaseProps {
  mode: "range";
  selected?: DateRange | undefined;
  onSelect?: (range: DateRange | undefined) => void;
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;
