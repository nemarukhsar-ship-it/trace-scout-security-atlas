import { jsPDF } from "jspdf";

import { attackTypes, fixes, forensicSummary, kpis, summaryFacts, timeline } from "./sample-data";

export function buildReportPdf(fileName: string): Blob {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;

  const write = (text: string, size = 10, style: "normal" | "bold" = "normal", gap = 6) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const line of lines) {
      if (y + size > bottom) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y + size);
      y += size * 1.4;
    }
    y += gap;
  };
  const heading = (text: string) => {
    y += 8;
    write(text, 13, "bold", 4);
  };

  write("TraceOS Forensic Report", 20, "bold", 2);
  write(`Dataset: ${fileName}`, 10, "normal", 0);
  write(`Generated: ${new Date().toLocaleString()}`, 10);

  heading("Key metrics");
  write(`Total log events: ${kpis.totalEvents.toLocaleString("en-US")}`, 10, "normal", 0);
  write(`Threats detected: ${kpis.threats}`, 10, "normal", 0);
  write(`Attack duration: ${kpis.duration}`, 10, "normal", 0);
  write(`Overall risk score: ${kpis.riskScore}/100 (${kpis.riskLabel})`);

  heading("Attack type breakdown");
  for (const t of attackTypes) write(`${t.label}: ${t.count}`, 10, "normal", 0);
  y += 6;

  heading("Attack timeline");
  for (const e of timeline) {
    write(
      `${e.time}  [${e.severity.toUpperCase()}]  ${e.source} / ${e.actor} - ${e.description}`,
      10,
      "normal",
      2,
    );
  }

  heading("AI forensic summary");
  for (const s of forensicSummary) {
    write(s.title, 10, "bold", 0);
    write(s.body.replaceAll("→", "to"));
  }
  for (const f of summaryFacts) {
    write(`${f.label}: ${f.value.replaceAll("→", "to")}`, 10, "normal", 0);
  }
  y += 6;

  heading("Recommended fixes");
  fixes.forEach((f, i) => {
    write(`${i + 1}. [${f.priority.toUpperCase()}] ${f.title}`, 10, "bold", 0);
    write(f.detail, 10, "normal", 0);
    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(f.command, width - 12) as string[];
    for (const line of lines) {
      if (y + 9 > bottom) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin + 12, y + 9);
      y += 12;
    }
    y += 8;
  });

  return doc.output("blob");
}
