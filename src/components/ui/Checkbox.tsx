import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** A native checkbox (keyboard, forms, screen readers) with our own look. Wrap it in a label. */
export const Checkbox = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">>(
  ({ className, ...props }, ref) => (
    <span className={cn("relative flex h-6 w-6 shrink-0", className)}>
      <input
        ref={ref}
        type="checkbox"
        className="peer h-full w-full cursor-pointer appearance-none rounded-[8px] border-2 border-slate-300 bg-white transition-colors checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        {...props}
      />
      <Check
        aria-hidden
        strokeWidth={3.5}
        className="pointer-events-none absolute inset-0 m-auto h-4 w-4 scale-50 text-white opacity-0 transition-all duration-200 ease-out peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:transition-none"
      />
    </span>
  ),
);
Checkbox.displayName = "Checkbox";
