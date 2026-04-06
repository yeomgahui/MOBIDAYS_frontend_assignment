"use client";

import { useQuery } from "@tanstack/react-query";

import { campaignsQueryOptions } from "@/queries/campaigns";

export function CampaignsApiTest() {
  const { data, isPending, isError, error, refetch, isFetching } = useQuery(
    campaignsQueryOptions,
  );

  function handleRefetch() {
    void refetch();
  }

  return (
    <section
      className="w-full max-w-full border border-zinc-200 rounded-lg p-4 dark:border-zinc-800"
      aria-label="GET /campaigns API 테스트"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          API 테스트 · GET /campaigns
        </h2>
        <button
          type="button"
          onClick={handleRefetch}
          disabled={isFetching}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          {isFetching ? "불러오는 중…" : "다시 요청"}
        </button>
      </div>

      {isPending ? (
        <p className="text-sm text-zinc-500">로딩 중…</p>
      ) : null}

      {isError ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error instanceof Error ? error.message : "요청에 실패했습니다."}
        </p>
      ) : null}

      {data && !isError ? (
        <div className="space-y-2">
          <p className="text-xs text-zinc-500">
            총 {data.length}건 (처음 5건만 표시)
          </p>
          <ul className="max-h-48 overflow-auto rounded-md border border-zinc-100 text-left text-sm dark:border-zinc-800">
            {data.slice(0, 5).map((campaign) => (
              <li
                key={campaign.id}
                className="border-b border-zinc-100 px-3 py-2 last:border-b-0 dark:border-zinc-800"
              >
                <span className="font-mono text-xs text-zinc-500">{campaign.id}</span>
                <span className="mx-2 text-zinc-300 dark:text-zinc-600">·</span>
                <span className="text-zinc-800 dark:text-zinc-200">
                  {campaign.name ?? "(이름 없음)"}
                </span>
                <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {campaign.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
