import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { activitySeries } from "@/lib/sample-data";

import { Panel } from "./panel";

const config = {
  normal: { label: "Normal traffic", color: "var(--chart-1)" },
  malicious: { label: "Malicious events", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function ActivityChart() {
  return (
    <Panel title="Activity & Anomaly Spikes" description="Log events per 15 seconds">
      <ChartContainer config={config} className="aspect-auto h-[280px] w-full">
        <AreaChart data={activitySeries} margin={{ left: -16, right: 8, top: 8 }}>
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
            interval={3}
            tickFormatter={(v: string) => v.slice(0, 5)}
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
