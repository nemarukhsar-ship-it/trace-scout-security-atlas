import { Sparkles } from "lucide-react";

import { forensicSummary, summaryFacts } from "@/lib/sample-data";

import { Panel } from "./panel";

export function AiSummary() {
  return (
    <Panel
      title="AI Forensic Summary"
      description="Plain-English explanation of the incident"
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          <Sparkles className="size-3" /> AI generated
        </span>
      }
    >
      <div className="space-y-4">
        {forensicSummary.map((s, i) => (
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
        {summaryFacts.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.label}</dt>
            <dd className="mt-0.5 truncate font-mono text-sm text-foreground">{f.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
