import { cn } from "@/lib/utils";

interface DraftProgressProps {
  /** Names the bar for screen readers, e.g. "Kelengkapan invoice". */
  label: string;
  /** What is still missing, or that nothing is. */
  hint: string;
  done: number;
  total: number;
}

/** How far along an unfinished draft is: the next hint, "n dari m beres" and a bar. */
export function DraftProgress({ label, hint, done, total }: DraftProgressProps) {
  const isReady = done === total;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className={cn("font-semibold", isReady ? "text-emerald-600" : "text-amber-800")}>
          {hint}
        </span>
        <span className="shrink-0 text-muted-foreground tabular-nums">
          {done} dari {total} beres
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
            isReady ? "bg-emerald-500" : "bg-primary",
          )}
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
