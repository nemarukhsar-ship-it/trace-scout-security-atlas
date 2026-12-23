import { createFileRoute } from "@tanstack/react-router";

import { Panel } from "@/components/dashboard/panel";
import { UploadBanner } from "@/components/dashboard/upload-banner";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Upload Logs — TraceOS" },
      { name: "description", content: "Upload .csv, .log, .json or .evtx attack log files to TraceOS for AI analysis." },
      { property: "og:title", content: "Upload Logs — TraceOS" },
      { property: "og:description", content: "Upload .csv, .log, .json or .evtx attack log files to TraceOS for AI analysis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadPage,
});

const formats = [
  { ext: ".csv", note: "Tabular exports such as auth or firewall event tables" },
  { ext: ".log", note: "Plain text system logs: auth.log, syslog, access logs" },
  { ext: ".json", note: "Structured events from agents and cloud audit trails" },
  { ext: ".evtx", note: "Windows Event Log files" },
];

function UploadPage() {
  return (
    <div className="space-y-4 md:space-y-6">
      <UploadBanner large />
      <Panel title="Supported formats" description="One file per analysis">
        <ul className="grid gap-3 sm:grid-cols-2">
          {formats.map((f) => (
            <li key={f.ext} className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3">
              <span className="shrink-0 rounded-md bg-primary/10 px-2 py-1 font-mono text-xs font-semibold text-primary">
                {f.ext}
              </span>
              <span className="min-w-0 text-sm text-muted-foreground">{f.note}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
