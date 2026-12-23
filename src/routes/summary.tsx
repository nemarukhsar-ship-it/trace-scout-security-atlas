import { createFileRoute } from "@tanstack/react-router";

import { AiSummary } from "@/components/dashboard/ai-summary";
import { FixesCard } from "@/components/dashboard/fixes-card";

export const Route = createFileRoute("/summary")({
  head: () => ({
    meta: [
      { title: "AI Summary & Fixes — TraceOS" },
      { name: "description", content: "Plain-English forensic summary of the attack and a prioritized checklist of remediation steps." },
      { property: "og:title", content: "AI Summary & Fixes — TraceOS" },
      { property: "og:description", content: "Plain-English forensic summary of the attack and a prioritized checklist of remediation steps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SummaryPage,
});

function SummaryPage() {
  return (
    <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-2">
      <AiSummary />
      <FixesCard />
    </div>
  );
}
