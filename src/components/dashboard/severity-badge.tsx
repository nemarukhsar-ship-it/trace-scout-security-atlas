import type { Severity } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const styles: Record<Severity, string> = {
  critical: "border-destructive/40 bg-destructive/15 text-destructive",
  high: "border-warning/40 bg-warning/15 text-warning",
  medium: "border-primary/40 bg-primary/15 text-primary",
  low: "border-success/40 bg-success/15 text-success",
};

export const severityDot: Record<Severity, string> = {
  critical: "bg-destructive",
  high: "bg-warning",
  medium: "bg-primary",
  low: "bg-success",
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        styles[severity],
        className,
      )}
    >
      {severity}
    </span>
  );
}
