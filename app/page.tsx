import Image from "next/image";
import { CampaignsApiTest } from "@/components/common/campaigns-api-test";
import { DatePickerSamples } from "@/components/common/date-picker-samples";
import { LineChart } from "@/components/common/charts";
import { ToggleGroupSamples } from "@/components/common/toggle-group-samples";

interface SampleChartRow extends Record<string, string | number | undefined> {
  month: string;
  sales: number;
  profit: number;
}

const sampleChartData: SampleChartRow[] = [
  { month: "1월", sales: 4000, profit: 2400 },
  { month: "2월", sales: 3000, profit: 1398 },
  { month: "3월", sales: 2000, profit: 9800 },
  { month: "4월", sales: 2780, profit: 3908 },
  { month: "5월", sales: 1890, profit: 4800 },
  { month: "6월", sales: 2390, profit: 3800 },
];

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the page.tsx file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>

        <CampaignsApiTest />

        <DatePickerSamples />

        <ToggleGroupSamples />

        <section
          className="w-full max-w-full border border-zinc-200 rounded-lg p-4 dark:border-zinc-800"
          aria-label="Recharts LineChart 샘플"
        >
          <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Line chart 샘플 (Recharts)
          </h2>
          <LineChart
            className="w-full min-h-[300px]"
            data={sampleChartData}
            xDataKey="month"
            series={[
              { dataKey: "sales", name: "매출", stroke: "#8884d8" },
              { dataKey: "profit", name: "이익", stroke: "#82ca9d" },
            ]}
            height={280}
          />
        </section>

        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={16}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
        </div>
      </main>
    </div>
  );
}
