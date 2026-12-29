import { Cell, Pie, PieChart } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useDataset } from "@/hooks/use-dataset";
import { attackTypes, kpis } from "@/lib/sample-data";

import { Panel } from "./panel";

// Real backend categories ke liye alag-alag chart colors
const PALETTE = [
  "hsl(0, 72%, 51%)",    // Red
  "hsl(25, 95%, 53%)",   // Orange
  "hsl(45, 93%, 47%)",   // Yellow
  "hsl(217, 91%, 60%)",  // Blue
  "hsl(262, 83%, 58%)",  // Purple
  "hsl(142, 71%, 45%)",  // Green
];

export function AttackBreakdown() {
  const { analysisResult } = useDataset();

  let data: { key: string; label: string; count: number; color: string }[] = attackTypes.map((t) => ({
    key: String(t.key),
    label: t.label,
    count: t.count,
    color: t.color,
  }));
  let totalCount = kpis.threats;
  let description = "Share of detected threats (Demo)";

  if (analysisResult && analysisResult.summary) {
    const summaryKeys = Object.keys(analysisResult.summary);
    const primaryKey = summaryKeys[0];
    if (primaryKey && analysisResult.summary[primaryKey]) {
      const primaryCounts = analysisResult.summary[primaryKey];
      const entries = Object.entries(primaryCounts);

      if (entries.length > 0) {
        data = entries.map(([label, count], idx) => ({
          key: label.toLowerCase().replace(/[^a-z0-9]/g, "_") || `cat_${idx}`,
          label: String(label),
          count: Number(count),
          color: PALETTE[idx % PALETTE.length] ?? "#ef4444",
        }));

        totalCount = data.reduce((sum, item) => sum + item.count, 0);
        description = `Distribution by "${primaryKey}" (Live Backend)`;
      }
    }
  }

  const config = Object.fromEntries(
    data.map((t) => [t.key, { label: t.label, color: t.color }]),
  ) satisfies ChartConfig;

  return (
    <Panel title="Attack Type Breakdown" description={description}>
      <div className="relative mx-auto h-[190px] w-full max-w-[240px]">
        <ChartContainer config={config} className="aspect-auto h-full w-full">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="key" />} />
            <Pie
              data={data}
              dataKey="count"
              nameKey="key"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((t) => (
                <Cell key={t.key} fill={t.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold">
            {totalCount.toLocaleString("en-US")}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {analysisResult ? "events" : "threats"}
          </span>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5">
        {data.map((t) => (
          <li key={t.key} className="flex items-center gap-2.5 text-sm">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: t.color }} />
            <span className="min-w-0 flex-1 truncate text-foreground">{t.label}</span>
            <span className="font-mono text-foreground">{t.count.toLocaleString("en-US")}</span>
            <span className="w-10 text-right font-mono text-xs text-muted-foreground">
              {Math.round((t.count / Math.max(totalCount, 1)) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}