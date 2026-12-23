import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { DEFAULT_DATASET } from "@/lib/sample-data";

type DatasetState = {
  fileName: string;
  status: "analyzed" | "analyzing";
  analyze: (fileName: string) => void;
};

const DatasetContext = createContext<DatasetState | null>(null);

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [fileName, setFileName] = useState(DEFAULT_DATASET);
  const [status, setStatus] = useState<DatasetState["status"]>("analyzed");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const analyze = useCallback((name: string) => {
    if (timer.current) clearTimeout(timer.current);
    setFileName(name);
    setStatus("analyzing");
    timer.current = setTimeout(() => {
      setStatus("analyzed");
      toast.success(`${name} analyzed`, {
        description: "Demo mode: showing the sample attack results.",
      });
    }, 1800);
  }, []);

  const value = useMemo(() => ({ fileName, status, analyze }), [fileName, status, analyze]);
  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDataset() {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error("useDataset must be used inside DatasetProvider");
  return ctx;
}
