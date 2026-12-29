import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { DEFAULT_DATASET } from "@/lib/sample-data";

export type AnalysisResult = {
  filename: string;
  total_logs: number;
  columns: string[];
  summary: Record<string, Record<string, number>>;
  preview: Record<string, unknown>[];
};

type DatasetState = {
  fileName: string;
  status: "analyzed" | "analyzing";
  analysisResult: AnalysisResult | null;
  analyze: (fileOrName: File | string) => Promise<void>;
};

const DatasetContext = createContext<DatasetState | null>(null);

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [fileName, setFileName] = useState(DEFAULT_DATASET);
  const [status, setStatus] = useState<DatasetState["status"]>("analyzed");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const analyze = useCallback(async (fileOrName: File | string) => {
    const name = typeof fileOrName === "string" ? fileOrName : fileOrName.name;
    setFileName(name);
    setStatus("analyzing");

    // Agar sirf string (filename) aaye, to fallback demo mode
    if (typeof fileOrName === "string") {
      setTimeout(() => {
        setStatus("analyzed");
        toast.info(`${name} loaded`, {
          description: "No file object provided — showing sample results.",
        });
      }, 1000);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", fileOrName);

      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data: AnalysisResult = await response.json();
      setAnalysisResult(data);
      setStatus("analyzed");

      toast.success(`${data.filename} analyzed!`, {
        description: `${data.total_logs} logs processed by Python FastAPI backend.`,
      });
    } catch (error) {
      console.error("Backend error:", error);
      setStatus("analyzed");
      toast.error("Backend connection failed", {
        description: "Check that uvicorn is running on http://127.0.0.1:8000",
      });
    }
  }, []);

  const value = useMemo(
    () => ({ fileName, status, analysisResult, analyze }),
    [fileName, status, analysisResult, analyze]
  );

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDataset() {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error("useDataset must be used inside DatasetProvider");
  return ctx;
}