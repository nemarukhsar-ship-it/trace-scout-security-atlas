import { Activity, Gauge, ShieldAlert, Timer, type LucideIcon } from "lucide-react";

import { kpis } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

function Kpi({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  children,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: "primary" | "destructive" | "warning" | "success";
  children?: React.ReactNode;
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    destructive: "bg-destructive/10 text-destructive",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
  };
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-5",
        tone === "destructive" ? "border-destructive/40" : "border-border",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
          <Icon className="size-4" />
        </span>
      </div>
      <p
        className={cn(
          "mt-3 font-mono text-3xl font-semibold tracking-tight",
          tone === "destructive" ? "text-destructive" : "text-foreground",
        )}
      >
        {value}
      </p>
      {children}
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function KpiCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label="Total Log Events"
        value={kpis.totalEvents.toLocaleString("en-US")}
        hint="Parsed from 1 file"
        icon={Activity}
        tone="primary"
      />
      <Kpi
        label="Threats Detected"
        value={String(kpis.threats)}
        hint="Across 4 attack types"
        icon={ShieldAlert}
        tone="destructive"
      />
      <Kpi
        label="Attack Duration"
        value={kpis.duration}
        hint="10:12:04 AM → 10:16:16 AM"
        icon={Timer}
        tone="warning"
      />
      <Kpi
        label="Overall Risk Score"
        value={`${kpis.riskScore}/100`}
        hint={`${kpis.riskLabel} — immediate action needed`}
        icon={Gauge}
        tone="destructive"
      >
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-destructive" style={{ width: `${kpis.riskScore}%` }} />
        </div>
      </Kpi>
    </div>
  );
}
