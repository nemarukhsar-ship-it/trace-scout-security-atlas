import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Panel } from "@/components/dashboard/panel";
import { SeverityBadge } from "@/components/dashboard/severity-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDataset } from "@/hooks/use-dataset";
import { reportsHistory as sampleHistory } from "@/lib/sample-data";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports History — TraceOS" },
      { name: "description", content: "Past log analyses with event counts, threats detected and risk scores." },
      { property: "og:title", content: "Reports History — TraceOS" },
      { property: "og:description", content: "Past log analyses with event counts, threats detected and risk scores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});

type HistoryEntry = {
  id: string;
  file: string;
  date: string;
  events: number;
  threats: number;
  risk: number;
  severity: "critical" | "high" | "medium" | "low";
};

const STORAGE_KEY = "traceos_reports_history";

function ReportsPage() {
  const { analysisResult, fileName } = useDataset();
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as HistoryEntry[];
    } catch {
      // ignore storage errors
    }
    return sampleHistory as HistoryEntry[];
  });

  useEffect(() => {
    if (!analysisResult) return;

    const totalEvents = analysisResult.total_logs;
    let threats = 0;

    if (analysisResult.summary) {
      const summaryKeys = Object.keys(analysisResult.summary);
      const primaryKey = summaryKeys[0];
      if (primaryKey && analysisResult.summary[primaryKey]) {
        const entries = Object.entries(analysisResult.summary[primaryKey]);
        threats = entries.reduce((acc, [key, val]) => {
          const k = String(key).toLowerCase();
          if (k === "0" || k === "normal" || k === "benign" || k === "ok") return acc;
          return acc + Number(val);
        }, 0);
      }
    }

    const risk = Math.min(100, Math.round((threats / Math.max(totalEvents, 1)) * 100));
    const severity: HistoryEntry["severity"] =
      risk >= 70 ? "critical" : risk >= 40 ? "high" : risk >= 15 ? "medium" : "low";

    const currentFile = analysisResult.filename || fileName;

    setHistory((prev) => {
      // Agar top par wahi file aur same event count pehle se hai to duplicate na banayein
      if (prev[0] && prev[0].file === currentFile && prev[0].events === totalEvents) {
        return prev;
      }

      const newEntry: HistoryEntry = {
        id: `live-${Date.now()}`,
        file: currentFile,
        date: "Just now",
        events: totalEvents,
        threats,
        risk,
        severity,
      };

      const updated = [newEntry, ...prev].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, [analysisResult, fileName]);

  return (
    <Panel title="Past analyses" description="Most recent first">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>File</TableHead>
            <TableHead>Analyzed</TableHead>
            <TableHead className="text-right">Events</TableHead>
            <TableHead className="text-right">Threats</TableHead>
            <TableHead className="text-right">Risk</TableHead>
            <TableHead className="text-right">Severity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-mono text-sm text-foreground">{r.file}</TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{r.date}</TableCell>
              <TableCell className="text-right font-mono">{r.events.toLocaleString("en-US")}</TableCell>
              <TableCell className="text-right font-mono">{r.threats.toLocaleString("en-US")}</TableCell>
              <TableCell className="text-right font-mono">{r.risk}/100</TableCell>
              <TableCell className="text-right">
                <SeverityBadge severity={r.severity} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
}