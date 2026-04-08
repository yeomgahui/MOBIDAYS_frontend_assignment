import { Suspense } from "react";

import { CampaignDashboard } from "@/screens/campaign-dashboard/ui/CampaignDashboard";

export default function Home() {
  return (
    <div className="min-h-full bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          캠페인 대시보드
        </h1>
        <Suspense
          fallback={
            <section
              aria-busy="true"
              aria-label="캠페인 대시보드 로딩"
              className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-64 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </section>
          }
        >
          <CampaignDashboard />
        </Suspense>
      </main>
    </div>
  );
}
