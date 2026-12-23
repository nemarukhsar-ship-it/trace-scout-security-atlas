import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ActivityChart } from "@/components/dashboard/activity-chart";
import { AiSummary } from "@/components/dashboard/ai-summary";
import { AttackBreakdown } from "@/components/dashboard/attack-breakdown";
import { AttackTimeline } from "@/components/dashboard/attack-timeline";
import { FixesCard } from "@/components/dashboard/fixes-card";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { UploadBanner } from "@/components/dashboard/upload-banner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TraceOS — AI-Assisted OS Attack Log Analyzer" },
      { name: "description", content: "Security dashboard that turns OS attack logs into threat metrics, an attack timeline, a forensic summary and fixes." },
      { property: "og:title", content: "TraceOS — AI-Assisted OS Attack Log Analyzer" },
      { property: "og:description", content: "Security dashboard that turns OS attack logs into threat metrics, an attack timeline, a forensic summary and fixes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="space-y-4 md:space-y-6">
      <UploadBanner />
      <KpiCards />
      <div className="grid gap-4 md:gap-6 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <ActivityChart />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <AttackBreakdown />
        </div>
      </div>
      <AttackTimeline
        action={
          <Link
            to="/timeline"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Open timeline <ArrowRight className="size-3" />
          </Link>
        }
      />
      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-2">
        <AiSummary />
        <FixesCard />
      </div>
    </div>
  );
}
