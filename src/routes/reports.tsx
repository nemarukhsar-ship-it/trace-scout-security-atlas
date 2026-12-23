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
import { reportsHistory } from "@/lib/sample-data";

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

function ReportsPage() {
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
          {reportsHistory.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-mono text-sm text-foreground">{r.file}</TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">{r.date}</TableCell>
              <TableCell className="text-right font-mono">{r.events.toLocaleString("en-US")}</TableCell>
              <TableCell className="text-right font-mono">{r.threats}</TableCell>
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
