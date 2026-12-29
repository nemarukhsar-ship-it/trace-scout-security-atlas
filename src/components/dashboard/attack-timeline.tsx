import { useDataset } from "@/hooks/use-dataset";
import { timeline as sampleTimeline } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

import { Panel } from "./panel";
import { SeverityBadge, severityDot } from "./severity-badge";

type TimelineItem = {
  id: string;
  time: string;
  source: string;
  actor: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
};

export function AttackTimeline({ action }: { action?: React.ReactNode }) {
  const { analysisResult } = useDataset();

  let events: TimelineItem[] = sampleTimeline as TimelineItem[];
  let description = `${events.length} key events in chronological order (Demo)`;

  if (analysisResult && Array.isArray(analysisResult.preview) && analysisResult.preview.length > 0) {
    events = analysisResult.preview.slice(0, 10).map((row, idx) => {
      const r = row as Record<string, unknown>;
      const time = String(r["timestamp"] ?? r["time"] ?? r["date"] ?? `Event #${idx + 1}`);
      const source = String(r["service"] ?? r["source"] ?? r["protocol"] ?? "system");
      const actor = String(r["source_ip"] ?? r["ip"] ?? r["username"] ?? r["user"] ?? "unknown");
      const status = String(r["status"] ?? r["label"] ?? r["action"] ?? r["event"] ?? "Log Entry");
      const user = r["username"] ?? r["user"];
      const city = r["city"] ?? r["location"];

      const statusLower = status.toLowerCase();
      let severity: TimelineItem["severity"] = "low";
      if (statusLower.includes("fail") || statusLower.includes("attack") || statusLower.includes("critical")) {
        severity = "high";
      } else if (statusLower.includes("error") || statusLower.includes("deny") || statusLower.includes("block")) {
        severity = "critical";
      } else if (statusLower.includes("warn") || statusLower.includes("suspicious")) {
        severity = "medium";
      }

      const details = [
        `${status} event on "${source}"`,
        user ? `for user "${String(user)}"` : "",
        r["source_ip"] ? `from ${String(r["source_ip"])}` : "",
        city ? `(${String(city)})` : "",
      ]
        .filter(Boolean)
        .join(" ");

      return {
        id: `live-${idx}`,
        time,
        source,
        actor,
        category: status,
        severity,
        description: details,
      };
    });

    description = `${events.length} live events previewed from ${analysisResult.filename}`;
  }

  return (
    <Panel title="Attack Timeline" description={description} action={action}>
      <ol className="relative">
        {events.map((e, i) => (
          <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
            {i < events.length - 1 && (
              <span className="absolute left-[5px] top-4 h-full w-px bg-border" aria-hidden="true" />
            )}
            <span
              className={cn(
                "relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-card",
                severityDot[e.severity],
              )}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <time className="font-mono text-xs font-medium text-primary">{e.time}</time>
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {e.source} · {e.actor}
                </span>
                <span className="text-xs text-muted-foreground">{e.category}</span>
                <SeverityBadge severity={e.severity} className="sm:ml-auto" />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground">{e.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}