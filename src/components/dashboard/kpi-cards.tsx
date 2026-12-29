import { Activity, Gauge, ShieldAlert, Timer, type LucideIcon } from "lucide-react";

import { useDataset } from "@/hooks/use-dataset";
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
  const { analysisResult, fileName } = useDataset();

  const totalEvents = analysisResult ? analysisResult.total_logs : kpis.totalEvents;
  const totalHint = analysisResult
    ? `Parsed from ${fileName} (Live Backend)`
    : "Parsed from 1 file (Demo)";

  let detectedThreats = kpis.threats;
  let categoriesCount = 4;

  if (analysisResult && analysisResult.summary) {
    const summaryKeys = Object.keys(analysisResult.summary);
    const primaryKey = summaryKeys[0];
    if (primaryKey && analysisResult.summary[primaryKey]) {
      const primaryCounts = analysisResult.summary[primaryKey];
      const entries = Object.entries(primaryCounts);
      categoriesCount = entries.length;
      const threatSum = entries.reduce((acc, [key, val]) => {
        const k = String(key).toLowerCase();
        if (k === "0" || k === "normal" || k === "benign" || k === "ok") return acc;
        return acc + Number(val);
      }, 0);
      detectedThreats = threatSum > 0 ? threatSum : 0;
    }
  }

  const riskScore = analysisResult
    ? Math.min(100, Math.round((detectedThreats / Math.max(totalEvents, 1)) * 100))
    : kpis.riskScore;

  const riskLabel =
    riskScore >= 70 ? "Critical" : riskScore >= 40 ? "High" : riskScore >= 15 ? "Moderate" : "Low";

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label="Total Log Events"
        value={totalEvents.toLocaleString("en-US")}
        hint={totalHint}
        icon={Activity}
        tone="primary"
      />
      <Kpi
        label="Threats Detected"
        value={detectedThreats.toLocaleString("en-US")}
        hint={
          analysisResult
            ? `Across ${categoriesCount} detected classes`
            : "Across 4 attack types"
        }
        icon={ShieldAlert}
        tone="destructive"
      />
      <Kpi
        label="Columns Analyzed"
        value={analysisResult ? String(analysisResult.columns.length) : kpis.duration}
        hint={
          analysisResult
            ? `Fields: ${analysisResult.columns.slice(0, 3).join(", ")}…`
            : "10:12:04 AM → 10:16:16 AM"
        }
        icon={Timer}
        tone="warning"
      />
      <Kpi
        label="Overall Risk Score"
        value={`${riskScore}/100`}
        hint={
          analysisResult
            ? `${riskLabel} — calculated from live logs`
            : `${kpis.riskLabel} — immediate action needed`
        }
        icon={Gauge}
        tone={riskScore >= 40 ? "destructive" : "warning"}
      >
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full",
              riskScore >= 40 ? "bg-destructive" : "bg-warning",
            )}
            style={{ width: `${riskScore}%` }}
          />
        </div>
      </Kpi>
    </div>
  );
}