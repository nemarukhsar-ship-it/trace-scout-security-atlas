import { createFileRoute } from "@tanstack/react-router";

import { AttackTimeline } from "@/components/dashboard/attack-timeline";

export const Route = createFileRoute("/timeline")({
  head: () => ({
    meta: [
      { title: "Attack Timeline — TraceOS" },
      { name: "description", content: "Chronological view of every key attack event with timestamps, source, severity and description." },
      { property: "og:title", content: "Attack Timeline — TraceOS" },
      { property: "og:description", content: "Chronological view of every key attack event with timestamps, source, severity and description." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TimelinePage,
});

function TimelinePage() {
  return <AttackTimeline />;
}
