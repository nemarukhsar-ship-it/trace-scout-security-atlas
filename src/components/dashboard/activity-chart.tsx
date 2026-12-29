import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useDataset } from "@/hooks/use-dataset";
import { activitySeries as sampleSeries } from "@/lib/sample-data";

import { Panel } from "./panel";

const config = {
  normal: { label: "Normal traffic", color: "var(--chart-1)" },
  malicious: { label: "Malicious events", color: "var(--chart-2)" },
} satisfies ChartConfig;

type ActivityPoint = {
  time: string;
  normal: number;
  malicious: number;
};

export function ActivityChart() {
  const { analysisResult } = useDataset();

  let data: ActivityPoint[] = sampleSeries;
  let description = "Log events per 15 seconds (Demo)";

  if (analysisResult && Array.isArray(analysisResult.preview) && analysisResult.preview.length > 0) {
    const buckets: Record<string, { normal: number; malicious: number }> = {};

    for (const row of analysisResult.preview) {
      const r = row as Record<string, unknown>;
      const rawTime = String(r["timestamp"] ?? r["time"] ?? r["date"] ?? "");
      // Time part nikalne ki koshish (e.g. "2026-01-01 10:12:04" -> "10:12")
      const timeMatch = rawTime.match(/(\d{1,2}:\d{2})/);
      const bucketKey = timeMatch?.[1] ?? (rawTime ? rawTime.slice(0, 10) : "Unknown");

      if (!buckets[bucketKey]) {
        buckets[bucketKey] = { normal: 0, malicious: 0 };
      }

      const status = String(r["status"] ?? r["label"] ?? r["action"] ?? r["event"] ?? "").toLowerCase();
      const isMalicious =
        status.includes("fail") ||
        status.includes("attack") ||
        status.includes("deny") ||
        status.includes("block") ||
        status.includes("error") ||
        status.includes("critical") ||
        status.includes("suspicious");

      if (isMalicious) {
        buckets[bucketKey].malicious += 1;
      } else {
        buckets[bucketKey].normal += 1;
      }
    }

    const entries = Object.entries(buckets).map(([time, counts]) => ({
      time,
      normal: counts.normal,
      malicious: counts.malicious,
    }));

    if (entries.length > 0) {
      data = entries;
      description = `Live preview distribution from ${analysisResult.filename}`;
    }
  }

  return (
    <Panel title="Activity & Anomaly Spikes" description={description}>
      <ChartContainer config={config} className="aspect-auto h-[280px] w-full">
        <AreaChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="fillNormal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-normal)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--color-normal)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillMalicious" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-malicious)" stopOpacity={0.45} />
              <stop offset="95%" stopColor="var(--color-malicious)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval="preserveStartEnd"
            tickFormatter={(v: string) => (v.length > 8 ? v.slice(0, 8) : v)}
            className="font-mono"
          />
          <YAxis tickLine={false} axisLine={false} className="font-mono" />
          <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
          <Area
            dataKey="normal"
            type="monotone"
            stroke="var(--color-normal)"
            strokeWidth={2}
            fill="url(#fillNormal)"
          />
          <Area
            dataKey="malicious"
            type="monotone"
            stroke="var(--color-malicious)"
            strokeWidth={2}
            fill="url(#fillMalicious)"
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </Panel>
  );
}