import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Panel } from "@/components/dashboard/panel";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — TraceOS" },
      { name: "description", content: "Analysis and alert preferences for your TraceOS workspace." },
      { property: "og:title", content: "Settings — TraceOS" },
      { property: "og:description", content: "Analysis and alert preferences for your TraceOS workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const toggles = [
  { id: "auto", label: "Analyze files as soon as they are uploaded", hint: "Skip the Analyze with AI step.", initial: false },
  { id: "alerts", label: "Alert me about critical threats", hint: "Show a notice when the risk score is 80 or higher.", initial: true },
  { id: "mask", label: "Hide internal IP addresses in reports", hint: "Replace 10.x.x.x addresses in exported PDFs.", initial: false },
];

function SettingsPage() {
  const [values, setValues] = useState<Record<string, boolean>>(
    Object.fromEntries(toggles.map((t) => [t.id, t.initial])),
  );
  const [retention, setRetention] = useState("90");

  return (
    <div className="max-w-2xl space-y-4 md:space-y-6">
      <Panel title="Analysis" description="How TraceOS handles your log files">
        <ul className="divide-y divide-border">
          {toggles.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <Label htmlFor={t.id} className="text-sm font-medium text-foreground">
                  {t.label}
                </Label>
                <p className="mt-1 text-xs text-muted-foreground">{t.hint}</p>
              </div>
              <Switch
                id={t.id}
                checked={values[t.id] === true}
                onCheckedChange={(v) => setValues((prev) => ({ ...prev, [t.id]: v }))}
              />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Report retention" description="How long past analyses stay in Reports History">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="retention" className="text-sm text-foreground">
            Keep reports for
          </Label>
          <Select value={retention} onValueChange={setRetention}>
            <SelectTrigger id="retention" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Panel>
    </div>
  );
}
