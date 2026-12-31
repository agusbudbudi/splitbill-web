import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** The one loading spinner for buttons. `Button` draws it by itself. */
export function Spinner({ className }: { className?: string }) {
  // data-spinner: Button hides its other icons while this one is there
  return <Loader2 data-spinner aria-hidden className={cn("h-4 w-4 shrink-0 animate-spin", className)} />;
}
