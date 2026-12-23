import { timeline } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

import { Panel } from "./panel";
import { SeverityBadge, severityDot } from "./severity-badge";

export function AttackTimeline({ action }: { action?: React.ReactNode }) {
  return (
    <Panel
      title="Attack Timeline"
      description={`${timeline.length} key events in chronological order`}
      action={action}
    >
      <ol className="relative">
        {timeline.map((e, i) => (
          <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
            {i < timeline.length - 1 && (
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
