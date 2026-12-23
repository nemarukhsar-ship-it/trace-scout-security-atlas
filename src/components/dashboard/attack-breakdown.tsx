import { Cell, Pie, PieChart } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { attackTypes, kpis } from "@/lib/sample-data";

import { Panel } from "./panel";

const config = Object.fromEntries(
  attackTypes.map((t) => [t.key, { label: t.label, color: t.color }]),
) satisfies ChartConfig;

const data = attackTypes.map((t) => ({ ...t }));

export function AttackBreakdown() {
  return (
    <Panel title="Attack Type Breakdown" description="Share of detected threats">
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
          <span className="font-mono text-2xl font-semibold">{kpis.threats}</span>
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">threats</span>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5">
        {attackTypes.map((t) => (
          <li key={t.key} className="flex items-center gap-2.5 text-sm">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: t.color }} />
            <span className="min-w-0 flex-1 truncate text-foreground">{t.label}</span>
            <span className="font-mono text-foreground">{t.count}</span>
            <span className="w-10 text-right font-mono text-xs text-muted-foreground">
              {Math.round((t.count / kpis.threats) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
