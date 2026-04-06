import { CampaignDashboard } from "@/features/campaign-dashboard/ui/CampaignDashboard";

export default function Home() {
  return (
    <div className="min-h-full bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          캠페인 대시보드
        </h1>
        <CampaignDashboard />
      </main>
    </div>
  );
}
