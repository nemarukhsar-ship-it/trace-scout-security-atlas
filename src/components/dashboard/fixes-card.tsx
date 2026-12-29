import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Checkbox } from "@/components/ui/checkbox";
import { useDataset } from "@/hooks/use-dataset";
import { fixes as sampleFixes } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

import { Panel } from "./panel";
import { SeverityBadge } from "./severity-badge";

export function FixesCard() {
  const { analysisResult } = useDataset();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);

  let activeFixes = sampleFixes;

  if (analysisResult) {
    const preview = analysisResult.preview || [];
    const summary = analysisResult.summary || {};

    // Real CSV preview/summary se top attacker IP aur targeted user nikalne ki koshish
    const ipCounts: Record<string, number> = {};
    const userCounts: Record<string, number> = {};
    const serviceCounts: Record<string, number> = {};

    for (const row of preview) {
      const ip = row["source_ip"] ?? row["ip"] ?? row["src_ip"];
      const user = row["username"] ?? row["user"];
      const service = row["service"];

      if (ip) ipCounts[String(ip)] = (ipCounts[String(ip)] || 0) + 1;
      if (user) userCounts[String(user)] = (userCounts[String(user)] || 0) + 1;
      if (service) serviceCounts[String(service)] = (serviceCounts[String(service)] || 0) + 1;
    }

    const topIp =
      Object.entries(ipCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "<attacker_ip>";
    const topUser =
      Object.entries(userCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "<target_user>";
    const topService =
      Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "sshd";

    // Summary se failed/dominant count nikalna
    const primaryKey = Object.keys(summary)[0];
    const failedCount =
      primaryKey && summary[primaryKey]
        ? Object.entries(summary[primaryKey]).find(([k]) =>
            k.toLowerCase().includes("fail"),
          )?.[1] ?? analysisResult.total_logs
        : analysisResult.total_logs;

    activeFixes = [
      {
        id: "block-ip",
        title: `Block top source IP (${topIp})`,
        detail: `Stop repeated authentication traffic observed in ${analysisResult.filename}.`,
        priority: "high",
        command: `sudo ufw deny from ${topIp}`,
      },
      {
        id: "lock-user",
        title: `Audit & lock targeted account (${topUser})`,
        detail: `High-frequency activity detected against user "${topUser}" on service "${topService}".`,
        priority: "high",
        command: `sudo passwd -l ${topUser} && sudo pkill -KILL -u ${topUser}`,
      },
      {
        id: "fail2ban",
        title: "Enable Fail2Ban for automated blocking",
        detail: `Mitigate the ${Number(failedCount).toLocaleString("en-US")} failed login events detected in the dataset.`,
        priority: "high",
        command: `sudo apt install -y fail2ban && sudo systemctl enable --now fail2ban`,
      },
      {
        id: "disable-ssh-pw",
        title: "Disable SSH password authentication",
        detail: "Enforce SSH key-based logins to eliminate brute-force password attacks.",
        priority: "medium",
        command: `sudo sed -i 's/^#\\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config && sudo systemctl restart ssh`,
      },
      {
        id: "audit-logs",
        title: "Review recent authentication logs",
        detail: `Verify all recent ${topService} events for lateral movement or unauthorized success.`,
        priority: "medium",
        command: `sudo grep -E "Failed|Accepted" /var/log/auth.log | tail -n 50`,
      },
    ];
  }

  const completed = activeFixes.filter((f) => done[f.id]).length;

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
      description={
        analysisResult
          ? `Tailored remediation for ${analysisResult.filename}`
          : "Work through these in order"
      }
      action={
        <span className="font-mono text-xs text-muted-foreground">
          {completed}/{activeFixes.length} done
        </span>
      }
    >
      <ul className="space-y-3">
        {activeFixes.map((f) => {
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