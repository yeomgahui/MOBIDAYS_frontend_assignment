"use client";

import { useState } from "react";

import { ToggleGroup, ToggleItem } from "@/components/common/toggle-group";

const itemClassName =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-900 data-[state=on]:border-zinc-900 data-[state=on]:bg-zinc-100 dark:data-[state=on]:border-zinc-300 dark:data-[state=on]:bg-zinc-800";

export function ToggleGroupSamples() {
  const [singleControlled, setSingleControlled] = useState<string | undefined>(
    "md",
  );
  const [multiControlled, setMultiControlled] = useState<string[]>([
    "bold",
  ]);

  return (
    <section
      className="w-full max-w-full border border-zinc-200 rounded-lg p-4 dark:border-zinc-800"
      aria-label="ToggleGroup 샘플"
    >
      <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        ToggleGroup 샘플 (headless)
      </h2>
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            단일 선택 · 비제어 (defaultValue)
          </p>
          <ToggleGroup
            type="single"
            defaultValue="b"
            className="flex flex-wrap gap-2"
            aria-label="비제어 단일 토글"
          >
            <ToggleItem value="a" className={itemClassName}>
              옵션 A
            </ToggleItem>
            <ToggleItem value="b" className={itemClassName}>
              옵션 B
            </ToggleItem>
            <ToggleItem value="c" className={itemClassName}>
              옵션 C
            </ToggleItem>
          </ToggleGroup>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            단일 선택 · 제어 (value / onValueChange)
          </p>
          <ToggleGroup
            type="single"
            value={singleControlled}
            onValueChange={setSingleControlled}
            className="flex flex-wrap gap-2"
            aria-label="제어 단일 토글"
          >
            <ToggleItem value="sm" className={itemClassName}>
              sm
            </ToggleItem>
            <ToggleItem value="md" className={itemClassName}>
              md
            </ToggleItem>
            <ToggleItem value="lg" className={itemClassName}>
              lg
            </ToggleItem>
          </ToggleGroup>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            현재 값: {singleControlled ?? "(없음)"}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            다중 선택 · 제어
          </p>
          <ToggleGroup
            type="multiple"
            value={multiControlled}
            onValueChange={setMultiControlled}
            className="flex flex-wrap gap-2"
            aria-label="서식 다중 토글"
          >
            <ToggleItem value="bold" className={itemClassName}>
              굵게
            </ToggleItem>
            <ToggleItem value="italic" className={itemClassName}>
              기울임
            </ToggleItem>
            <ToggleItem value="underline" className={itemClassName}>
              밑줄
            </ToggleItem>
          </ToggleGroup>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            선택됨: {multiControlled.length ? multiControlled.join(", ") : "(없음)"}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            세로 방향 (orientation=&quot;vertical&quot;)
          </p>
          <ToggleGroup
            type="single"
            defaultValue="2"
            orientation="vertical"
            className="inline-flex flex-col gap-2"
            aria-label="세로 단일 토글"
          >
            <ToggleItem value="1" className={itemClassName}>
              첫째
            </ToggleItem>
            <ToggleItem value="2" className={itemClassName}>
              둘째
            </ToggleItem>
            <ToggleItem value="3" className={itemClassName}>
              셋째
            </ToggleItem>
          </ToggleGroup>
        </div>
      </div>
    </section>
  );
}
