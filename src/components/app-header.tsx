import { useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Download, FileCheck2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useDataset } from "@/hooks/use-dataset";
import { deliverFile } from "@/lib/download";

const titles: Record<string, string> = {
  "/": "Overview",
  "/upload": "Upload Logs",
  "/timeline": "Attack Timeline",
  "/summary": "AI Summary & Fixes",
  "/reports": "Reports History",
  "/settings": "Settings",
};

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { fileName, status } = useDataset();
  const [exporting, setExporting] = useState(false);
  const analyzing = status === "analyzing";

  const exportPdf = async () => {
    setExporting(true);
    try {
      const { buildReportPdf } = await import("@/lib/report-pdf");
      const blob = buildReportPdf(fileName);
      await deliverFile(blob, `traceos-report-${fileName.replace(/\.[^.]+$/, "")}.pdf`);
      toast.success("Report exported");
    } catch (error) {
      console.error(error);
      toast.error("The report could not be created. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-6">
      <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />
      <h1 className="min-w-0 truncate text-lg font-semibold tracking-tight">
        {titles[pathname] ?? "TraceOS"}
      </h1>
      <div className="ml-auto flex min-w-0 items-center gap-3">
        <div
          className="hidden min-w-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs sm:flex"
          data-testid="dataset-status"
        >
          {analyzing ? (
            <Loader2 className="size-3.5 shrink-0 animate-spin text-warning" />
          ) : (
            <FileCheck2 className="size-3.5 shrink-0 text-success" />
          )}
          <span className="truncate font-mono text-foreground">{fileName}</span>
          <span className="text-muted-foreground">•</span>
          <span className={analyzing ? "shrink-0 text-warning" : "shrink-0 text-success"}>
            {analyzing ? "Analyzing" : "Analyzed"}
          </span>
        </div>
        <Button
          onClick={exportPdf}
          disabled={exporting || analyzing}
          className="shrink-0 font-semibold shadow-glow"
        >
          {exporting ? <Loader2 className="animate-spin" /> : <Download />}
          <span className="hidden sm:inline">Export PDF Report</span>
          <span className="sm:hidden">Export</span>
        </Button>
      </div>
    </header>
  );
}
