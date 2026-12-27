"use client";

import React, { useId, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

interface TabOption {
  id: string;
  label: string;
  /** Lucide icon or a SplitBill mini icon (anything taking className). */
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
  rightContent?: React.ReactNode;
}

interface SegmentedControlProps {
  options: readonly TabOption[] | TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  variant?: "primary" | "secondary";
  id?: string;
}

/**
 * Native-style segmented control: a gray track with a white thumb that slides
 * to the selected option. Behaves as a tablist (arrow keys move the selection).
 */
export const SegmentedControl = ({
  options,
  activeId,
  onChange,
  className,
  id,
}: SegmentedControlProps) => {
  const thumbId = useId();
  const reduceMotion = useReducedMotion();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (optionId: string) => {
    if (optionId === activeId) return;
    haptic();
    onChange(optionId);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    select(options[next].id);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div id={id} className={cn("p-3", className)}>
      <div role="tablist" className="flex gap-1 rounded-sm bg-slate-100 p-1">
        {options.map((option, index) => {
          const isActive = activeId === option.id;
          return (
            <button
              key={option.id}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(option.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "relative flex-1 flex items-center justify-center gap-1.5 h-10 rounded-[6px] text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-1",
                isActive ? "text-primary" : "text-slate-500 hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`segmented-thumb-${thumbId}`}
                  // Only slide when the selection changes, not when the page shifts around it
                  layoutDependency={activeId}
                  className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 38 }
                  }
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {option.icon && (
                  <option.icon
                    className={cn(
                      "w-5 h-5 transition-[filter,opacity] duration-200",
                      // colored mini icons: full color only on the selected tab
                      !isActive && "grayscale opacity-60",
                    )}
                  />
                )}
                <span>{option.label}</span>
                {option.rightContent && (
                  <span className="flex items-center">{option.rightContent}</span>
                )}
                {option.badge && (
                  <span className="rounded-full bg-success/10 px-1.5 py-0.5 text-[10px] font-bold leading-none text-success">
                    {option.badge}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
