"use client";

import { cn } from "@/lib/utils";
import { FLAT_GAP, SectionCard } from "@/components/ui/SectionCard";
import { Card } from "@/components/ui/Card";

const PULSE = "animate-pulse motion-reduce:animate-none";

const Bar = ({ className }: { className?: string }) => (
  <div className={cn("rounded-full bg-slate-200/80", PULSE, className)} />
);

const Avatar = ({ className }: { className?: string }) => (
  <div className={cn("shrink-0 rounded-full bg-slate-200/80", PULSE, className)} />
);

/**
 * Placeholder while BillSummary's chunk loads on step 4. Built from the same
 * SectionCards (full bleed on mobile) and mirrors the real cards: summary
 * header + transfer box, payment methods, per-person rows. `floatingHeader`
 * keeps the first card floating, as BillSummary does on the detail page.
 */
export const BillSummarySkeleton = ({ floatingHeader = false }: { floatingHeader?: boolean }) => {
  const HeaderCard = floatingHeader ? Card : SectionCard;
  return (
  <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat ringkasan">
    {/* Summary header + transfer box */}
    <HeaderCard className="space-y-4 p-4">
      <div className="space-y-2">
        <Bar className="h-6 w-3/5" />
        <Bar className="h-3 w-28" />
      </div>
      <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="space-y-2">
          <Bar className="h-3 w-20" />
          <Bar className="h-8 w-44" />
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex -space-x-2">
            {[0, 1, 2].map((i) => (
              <Avatar key={i} className="h-8 w-8 border-2 border-white" />
            ))}
          </div>
          <Bar className="h-3 w-12" />
        </div>
      </div>
      <div className="space-y-3 rounded-md bg-primary/15 p-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 rounded-full bg-white/80" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-32 rounded-full bg-white/80" />
            <div className="h-3 w-40 rounded-full bg-white/60" />
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-md bg-white px-3 py-2.5">
          <Avatar className="h-9 w-9" />
          <div className="flex-1 space-y-1.5">
            <Bar className="h-3.5 w-16" />
            <Bar className="h-3 w-20" />
          </div>
          <Bar className="h-5 w-24" />
        </div>
      </div>
    </HeaderCard>

    {/* Payment methods */}
    <SectionCard className="space-y-3 p-3">
      <Bar className="mx-1 h-4 w-40" />
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-2.5 rounded-md border border-slate-100 p-3">
          <div className={cn("h-10 w-10 shrink-0 rounded-md bg-slate-200/80", PULSE)} />
          <div className="flex-1 space-y-1.5">
            <Bar className="h-3 w-12" />
            <Bar className="h-4 w-32" />
            <Bar className="h-3 w-24" />
          </div>
          <Bar className="h-10 w-[5.5rem]" />
        </div>
      ))}
    </SectionCard>

    {/* Per person */}
    <SectionCard className="space-y-3 p-3">
      <Bar className="mx-1 h-4 w-36" />
      {[0, 1].map((i) => (
        <div key={i} className="overflow-hidden rounded-md border border-slate-100">
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar className="h-10 w-10" />
            <div className="flex-1 space-y-1.5">
              <Bar className="h-3.5 w-20" />
              <Bar className="h-4 w-24" />
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Bar className="h-3 w-16" />
              <Bar className="h-4 w-20" />
            </div>
          </div>
          <div className="flex justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2">
            <div className="space-y-1.5">
              <Bar className="h-2.5 w-14" />
              <Bar className="h-3.5 w-16" />
            </div>
            <div className="flex flex-col items-end space-y-1.5">
              <Bar className="h-2.5 w-14" />
              <Bar className="h-3.5 w-16" />
            </div>
          </div>
        </div>
      ))}
    </SectionCard>
  </div>
);
};
