import { Sparkles } from "lucide-react";

import { useDataset } from "@/hooks/use-dataset";
import { forensicSummary, summaryFacts } from "@/lib/sample-data";

import { Panel } from "./panel";

export function AiSummary() {
  const { analysisResult, fileName } = useDataset();

  let summaryItems = forensicSummary;
  let facts = summaryFacts;
  let badgeText = "Demo summary";

  if (analysisResult) {
    badgeText = "Live analysis";
    const totalLogs = analysisResult.total_logs;
    const cols = analysisResult.columns;
    const summaryKeys = Object.keys(analysisResult.summary || {});

    const primaryCol = summaryKeys[0] ?? "event";
    let topCategory = "Unknown";
    let topCount = 0;
    let totalClasses = 0;

    if (summaryKeys.length > 0 && analysisResult.summary[primaryCol]) {
      const counts = analysisResult.summary[primaryCol];
      const entries = Object.entries(counts).sort((a, b) => Number(b[1]) - Number(a[1]));
      totalClasses = entries.length;
      if (entries.length > 0 && entries[0]) {
        topCategory = String(entries[0][0]);
        topCount = Number(entries[0][1]);
      }
    }

    const threatPercent =
      totalLogs > 0 ? ((topCount / totalLogs) * 100).toFixed(1) : "0";

    summaryItems = [
      {
        title: "Dataset Ingestion Complete",
        body: `Processed ${totalLogs.toLocaleString("en-US")} log entries from ${fileName} across ${cols.length} structured fields (${cols.slice(0, 5).join(", ")}${cols.length > 5 ? "…" : ""}).`,
      },
      {
        title: "Primary Pattern Detected",
        body:
          summaryKeys.length > 0
            ? `Grouped by "${primaryCol}", the dominant classification is "${topCategory}" with ${topCount.toLocaleString("en-US")} occurrences (${threatPercent}% of total logs) across ${totalClasses} detected classes.`
            : "No standard label, attack, severity, or status column was found for automatic grouping.",
      },
      {
        title: "Recommended Next Step",
        body: `Inspect the high-frequency "${topCategory}" entries in the Attack Type Breakdown and review the raw log preview from the backend to confirm whether escalation is required.`,
      },
    ];

    facts = [
      { label: "Source File", value: analysisResult.filename },
      { label: "Total Records", value: totalLogs.toLocaleString("en-US") },
      { label: "Primary Field", value: summaryKeys.length > 0 ? primaryCol : "N/A" },
      { label: "Dominant Class", value: topCategory },
    ];
  }

  return (
    <Panel
      title="AI Forensic Summary"
      description="Plain-English explanation of the incident"
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          <Sparkles className="size-3" /> {badgeText}
        </span>
      }
    >
      <div className="space-y-4">
        {summaryItems.map((s, i) => (
          <div key={s.title} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs text-muted-foreground">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-medium text-foreground">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
        {facts.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.label}</dt>
            <dd className="mt-0.5 truncate font-mono text-sm text-foreground">{f.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}