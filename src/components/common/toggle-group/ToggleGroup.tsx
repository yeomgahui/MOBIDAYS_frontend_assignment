"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { defaultToggleItemClassName } from "./toggle-group-styles";

export type ToggleGroupType = "single" | "multiple";

interface ToggleGroupBaseProps {
  className?: string;
  disabled?: boolean;
  children: ReactNode;
  orientation?: "horizontal" | "vertical";
  /** 포커스 이동 시 처음/끝에서 순환할지 여부 */
  loop?: boolean;
  /** 스크린 리더용 그룹 레이블 */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  type?: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
}

export interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ToggleGroupProps =
  | ToggleGroupSingleProps
  | ToggleGroupMultipleProps;

interface ToggleGroupContextValue {
  type: ToggleGroupType;
  disabled: boolean;
  orientation: "horizontal" | "vertical";
  loop: boolean;
  groupId: string;
  registerItem: (value: string, element: HTMLElement | null) => void;
  hasValue: (value: string) => boolean;
  singleValue: string | undefined;
  toggleItem: (value: string) => void;
  focusNext: (fromValue: string) => void;
  focusPrev: (fromValue: string) => void;
  focusFirst: () => void;
  focusLast: () => void;
  getTabIndexForItem: (value: string) => 0 | -1;
  setFocusedValue: (value: string | undefined) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(
  null,
);

function useToggleGroupContext(component: string): ToggleGroupContextValue {
  const ctx = useContext(ToggleGroupContext);
  if (!ctx) {
    throw new Error(`${component} must be used within ToggleGroup`);
  }
  return ctx;
}

function normalizeMultipleDefault(
  value: string[] | undefined,
): string[] {
  return value ?? [];
}

function ToggleGroup(props: ToggleGroupProps) {
  const {
    className,
    disabled = false,
    children,
    orientation = "horizontal",
    loop = true,
    type = "single",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
  } = props;

  const groupId = useId();
  const itemRegistry = useRef(new Map<string, HTMLElement>());
  const itemOrder = useRef<string[]>([]);

  const [focusedValue, setFocusedValue] = useState<string | undefined>(
    undefined,
  );

  const isSingle = type === "single";
  const singleProps = isSingle ? (props as ToggleGroupSingleProps) : undefined;
  const multipleProps = !isSingle
    ? (props as ToggleGroupMultipleProps)
    : undefined;

  const controlledSingle =
    singleProps !== undefined && singleProps.value !== undefined;
  const controlledMultiple =
    multipleProps !== undefined && multipleProps.value !== undefined;

  const [uncontrolledSingle, setUncontrolledSingle] = useState<
    string | undefined
  >(() => singleProps?.defaultValue);
  const [uncontrolledMultiple, setUncontrolledMultiple] = useState<string[]>(
    () => normalizeMultipleDefault(multipleProps?.defaultValue),
  );

  const singleValue = singleProps
    ? controlledSingle
      ? singleProps.value
      : uncontrolledSingle
    : undefined;

  const multipleValues = useMemo((): string[] => {
    if (isSingle) {
      return [];
    }
    if (controlledMultiple) {
      return multipleProps?.value ?? [];
    }
    return uncontrolledMultiple;
  }, [isSingle, controlledMultiple, multipleProps?.value, uncontrolledMultiple]);

  const hasValue = useCallback(
    (itemValue: string) => {
      if (isSingle) {
        return singleValue === itemValue;
      }
      return multipleValues.includes(itemValue);
    },
    [isSingle, singleValue, multipleValues],
  );

  const getOrderedValues = useCallback((): string[] => {
    const registered = itemOrder.current.filter((v) =>
      itemRegistry.current.has(v),
    );
    if (registered.length > 0) {
      return registered;
    }
    return Array.from(itemRegistry.current.keys());
  }, []);

  const focusItemByValue = useCallback((itemValue: string) => {
    const el = itemRegistry.current.get(itemValue);
    el?.focus();
  }, []);

  const onSingleChange = (props as ToggleGroupSingleProps).onValueChange;
  const onMultipleChange = (props as ToggleGroupMultipleProps).onValueChange;

  const toggleItem = useCallback(
    (itemValue: string) => {
      if (disabled) {
        return;
      }

      if (isSingle) {
        const next =
          singleValue === itemValue ? undefined : itemValue;
        if (!controlledSingle) {
          setUncontrolledSingle(next);
        }
        onSingleChange?.(next);
        return;
      }

      const nextSet = new Set(multipleValues);
      if (nextSet.has(itemValue)) {
        nextSet.delete(itemValue);
      } else {
        nextSet.add(itemValue);
      }
      const nextArr = Array.from(nextSet);
      if (!controlledMultiple) {
        setUncontrolledMultiple(nextArr);
      }
      onMultipleChange?.(nextArr);
    },
    [
      disabled,
      isSingle,
      singleValue,
      controlledSingle,
      controlledMultiple,
      multipleValues,
      onSingleChange,
      onMultipleChange,
    ],
  );

  const focusAdjacent = useCallback(
    (fromValue: string, direction: 1 | -1) => {
      const order = getOrderedValues();
      if (order.length === 0) {
        return;
      }
      let idx = order.indexOf(fromValue);
      if (idx === -1) {
        idx = direction > 0 ? -1 : 0;
      }
      let nextIdx = idx + direction;
      if (loop) {
        nextIdx =
          ((nextIdx % order.length) + order.length) % order.length;
      } else {
        if (nextIdx < 0 || nextIdx >= order.length) {
          return;
        }
      }
      const nextVal = order[nextIdx];
      if (nextVal) {
        focusItemByValue(nextVal);
      }
    },
    [getOrderedValues, loop, focusItemByValue],
  );

  const focusNext = useCallback(
    (fromValue: string) => {
      focusAdjacent(fromValue, 1);
    },
    [focusAdjacent],
  );

  const focusPrev = useCallback(
    (fromValue: string) => {
      focusAdjacent(fromValue, -1);
    },
    [focusAdjacent],
  );

  const focusFirst = useCallback(() => {
    const order = getOrderedValues();
    const first = order[0];
    if (first) {
      focusItemByValue(first);
    }
  }, [getOrderedValues, focusItemByValue]);

  const focusLast = useCallback(() => {
    const order = getOrderedValues();
    const last = order[order.length - 1];
    if (last) {
      focusItemByValue(last);
    }
  }, [getOrderedValues, focusItemByValue]);

  const registerItem = useCallback(
    (itemValue: string, element: HTMLElement | null) => {
      if (element) {
        itemRegistry.current.set(itemValue, element);
        if (!itemOrder.current.includes(itemValue)) {
          itemOrder.current.push(itemValue);
        }
      } else {
        itemRegistry.current.delete(itemValue);
        itemOrder.current = itemOrder.current.filter((v) => v !== itemValue);
      }
    },
    [],
  );

  const getTabIndexForItem = useCallback(
    (itemValue: string): 0 | -1 => {
      const order = getOrderedValues();
      if (order.length === 0) {
        return -1;
      }
      const selectedInSingle = isSingle && singleValue !== undefined;
      if (selectedInSingle && singleValue === itemValue) {
        return 0;
      }
      if (
        isSingle &&
        singleValue === undefined &&
        focusedValue === undefined
      ) {
        return itemValue === order[0] ? 0 : -1;
      }
      if (!isSingle && focusedValue === undefined) {
        return itemValue === order[0] ? 0 : -1;
      }
      if (focusedValue === itemValue) {
        return 0;
      }
      return -1;
    },
    [getOrderedValues, isSingle, singleValue, focusedValue],
  );

  const setFocusedValueStable = useCallback(
    (v: string | undefined) => {
      setFocusedValue(v);
    },
    [],
  );

  const contextValue = useMemo<ToggleGroupContextValue>(
    () => ({
      type: isSingle ? "single" : "multiple",
      disabled,
      orientation,
      loop,
      groupId,
      registerItem,
      hasValue,
      singleValue,
      toggleItem,
      focusNext,
      focusPrev,
      focusFirst,
      focusLast,
      getTabIndexForItem,
      setFocusedValue: setFocusedValueStable,
    }),
    [
      isSingle,
      disabled,
      orientation,
      loop,
      groupId,
      registerItem,
      hasValue,
      singleValue,
      toggleItem,
      focusNext,
      focusPrev,
      focusFirst,
      focusLast,
      getTabIndexForItem,
      setFocusedValueStable,
    ],
  );

  return (
    <ToggleGroupContext.Provider value={contextValue}>
      <div
        role="group"
        id={groupId}
        className={className}
        data-orientation={orientation}
        data-disabled={disabled ? "" : undefined}
        data-slot="toggle-group"
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

export interface ToggleItemProps {
  value: string;
  disabled?: boolean;
  /** 미지정 시 `defaultToggleItemClassName`(필터 바와 동일한 칩 스타일)이 적용됩니다. */
  className?: string;
  children: ReactNode;
  /** 폼 내부에서 submit 방지 등 */
  nativeButtonType?: "button" | "submit" | "reset";
}

function ToggleItem({
  value,
  disabled: itemDisabled = false,
  className,
  children,
  nativeButtonType = "button",
}: ToggleItemProps) {
  const ctx = useToggleGroupContext("ToggleItem");
  const mergedDisabled = ctx.disabled || itemDisabled;
  const pressed = ctx.hasValue(value);
  const tabIndex = ctx.getTabIndexForItem(value);
  const itemId = `${ctx.groupId}__item-${value}`;

  const assignRef = useCallback(
    (node: HTMLButtonElement | null) => {
      ctx.registerItem(value, node);
    },
    [ctx, value],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (mergedDisabled) {
      return;
    }

    const isHorizontal = ctx.orientation === "horizontal";
    const isVertical = ctx.orientation === "vertical";

    switch (event.key) {
      case "ArrowRight":
        if (isHorizontal) {
          event.preventDefault();
          ctx.focusNext(value);
        }
        break;
      case "ArrowLeft":
        if (isHorizontal) {
          event.preventDefault();
          ctx.focusPrev(value);
        }
        break;
      case "ArrowDown":
        if (isVertical) {
          event.preventDefault();
          ctx.focusNext(value);
        }
        break;
      case "ArrowUp":
        if (isVertical) {
          event.preventDefault();
          ctx.focusPrev(value);
        }
        break;
      case "Home":
        event.preventDefault();
        ctx.focusFirst();
        break;
      case "End":
        event.preventDefault();
        ctx.focusLast();
        break;
      default:
        break;
    }
  };

  return (
    <button
      ref={assignRef}
      type={nativeButtonType}
      id={itemId}
      tabIndex={tabIndex}
      className={className ?? defaultToggleItemClassName}
      disabled={mergedDisabled}
      aria-pressed={pressed}
      data-state={pressed ? "on" : "off"}
      data-slot="toggle-item"
      data-disabled={mergedDisabled ? "" : undefined}
      onKeyDown={handleKeyDown}
      onFocus={() => {
        if (!mergedDisabled) {
          ctx.setFocusedValue(value);
        }
      }}
      onBlur={(e) => {
        const related = e.relatedTarget;
        if (
          related === null ||
          !(related instanceof Node) ||
          !e.currentTarget.contains(related)
        ) {
          ctx.setFocusedValue(undefined);
        }
      }}
      onClick={() => {
        if (!mergedDisabled) {
          ctx.toggleItem(value);
        }
      }}
    >
      {children}
    </button>
  );
}

ToggleItem.displayName = "ToggleItem";

ToggleGroup.Item = ToggleItem as typeof ToggleItem & {
  (props: ToggleItemProps): ReactElement;
};

ToggleGroup.displayName = "ToggleGroup";

export { ToggleGroup, ToggleItem };
