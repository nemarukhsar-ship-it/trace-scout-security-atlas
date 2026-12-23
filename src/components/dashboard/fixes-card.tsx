import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Checkbox } from "@/components/ui/checkbox";
import { fixes } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

import { Panel } from "./panel";
import { SeverityBadge } from "./severity-badge";

export function FixesCard() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const completed = fixes.filter((f) => done[f.id]).length;

  const copy = async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(id);
      toast.success("Command copied");
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
    } catch {
      toast.error("Copying is blocked in this browser. Select the command and copy it manually.");
    }
  };

  return (
    <Panel
      title="Recommended Solutions & Fixes"
      description="Work through these in order"
      action={
        <span className="font-mono text-xs text-muted-foreground">
          {completed}/{fixes.length} done
        </span>
      }
    >
      <ul className="space-y-3">
        {fixes.map((f) => {
          const checked = done[f.id] === true;
          return (
            <li key={f.id} className="rounded-lg border border-border bg-background/40 p-3">
              <div className="flex items-start gap-3">
                <Checkbox
                  id={f.id}
                  checked={checked}
                  onCheckedChange={(v) => setDone((d) => ({ ...d, [f.id]: v === true }))}
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <label
                      htmlFor={f.id}
                      className={cn(
                        "cursor-pointer text-sm font-medium text-foreground",
                        checked && "text-muted-foreground line-through",
                      )}
                    >
                      {f.title}
                    </label>
                    <SeverityBadge severity={f.priority} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{f.detail}</p>
                  <div className="mt-2 flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5">
                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-primary">
                      {f.command}
                    </code>
                    <button
                      type="button"
                      onClick={() => copy(f.id, f.command)}
                      aria-label={`Copy command: ${f.title}`}
                      className="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      {copied === f.id ? (
                        <Check className="size-3.5 text-success" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
