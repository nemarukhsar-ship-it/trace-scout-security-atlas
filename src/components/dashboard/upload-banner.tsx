import { useRef, useState, type DragEvent } from "react";
import { FileText, Loader2, Sparkles, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useDataset } from "@/hooks/use-dataset";
import { ACCEPTED_EXTENSIONS, isAcceptedFile } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export function UploadBanner({ large = false }: { large?: boolean }) {
  const { analyze, status } = useDataset();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const analyzing = status === "analyzing";

  const pick = (picked: File | undefined) => {
    if (!picked) return;
    if (!isAcceptedFile(picked.name)) {
      toast.error("Unsupported file type", {
        description: `Use a ${ACCEPTED_EXTENSIONS.join(", ")} file.`,
      });
      return;
    }
    setFile(picked);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files[0]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex gap-4 rounded-xl border border-dashed bg-card transition-colors",
        large
          ? "flex-col items-center px-6 py-14 text-center"
          : "flex-col p-4 sm:flex-row sm:items-center",
        dragging ? "border-primary bg-primary/5" : "border-border",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
          large ? "size-14" : "size-11",
        )}
      >
        <UploadCloud className={large ? "size-7" : "size-5"} />
      </div>
      <div className="min-w-0 flex-1">
        {file ? (
          <div className={cn("flex items-center gap-2", large && "justify-center")}>
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate font-mono text-sm text-foreground">{file.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {(file.size / 1024).toFixed(1)} KB
            </span>
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove file"
              className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <p className={cn("font-medium text-foreground", large ? "text-base" : "text-sm")}>
            Drag &amp; drop an attack log file here
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Supports <span className="font-mono">{ACCEPTED_EXTENSIONS.join("  ")}</span>
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="sr-only"
        aria-label="Log file"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant="outline" onClick={() => inputRef.current?.click()}>
          Browse files
        </Button>
        <Button
          disabled={!file || analyzing}
          onClick={() => {
            if (!file) return;
            analyze(file.name);
            setFile(null);
          }}
        >
          {analyzing ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {analyzing ? "Analyzing…" : "Analyze with AI"}
        </Button>
      </div>
    </div>
  );
}
