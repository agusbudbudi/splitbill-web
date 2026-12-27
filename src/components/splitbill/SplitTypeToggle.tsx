"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

interface SplitTypeToggleProps {
  value: "equally" | "proportionally";
  onChange: (value: "equally" | "proportionally") => void;
  className?: string;
}

const OPTIONS = [
  { value: "proportionally", label: "Proporsional" },
  { value: "equally", label: "Bagi rata" },
] as const;

export const SplitTypeToggle = ({ value, onChange, className }: SplitTypeToggleProps) => (
  <div role="radiogroup" aria-label="Cara bagi" className={cn("flex gap-1 p-1 bg-slate-200/70 rounded-sm", className)}>
    {OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={value === option.value}
        onClick={() => {
          if (value === option.value) return;
          haptic();
          onChange(option.value);
        }}
        className={cn(
          "flex-1 h-10 rounded-[6px] text-sm font-semibold transition-colors cursor-pointer",
          value === option.value
            ? "bg-white text-primary shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
            : "text-slate-500 hover:text-foreground",
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
);
