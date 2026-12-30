"use client";

import { useEffect, useState } from "react";
import { EntryPointCard } from "@/components/home/EntryPointCard";
import { EntryPointCardData } from "@/lib/types/entryPoint";
import { fetchEntryPoints } from "@/lib/api/entryPoints";
import { cn } from "@/lib/utils";
import { SectionCard } from "@/components/ui/SectionCard";

interface EntryPointSectionProps {
  title?: string;
  placement?: string;
}

const SKELETON_COUNT = 4;
const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

export const EntryPointSection = ({
  title,
  placement = "homepage-member",
}: EntryPointSectionProps) => {
  const [items, setItems] = useState<EntryPointCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchEntryPoints(placement)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        // Optional content: without it the section just stays hidden
        console.warn("Failed to load entry points:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [placement]);

  if (!loading && items.length === 0) return null;

  const skeletons = Array.from({ length: SKELETON_COUNT });
  const leftSkeletons = skeletons.filter((_, i) => i % 2 === 0);
  const rightSkeletons = skeletons.filter((_, i) => i % 2 === 1);
  const leftItems = items.filter((_, i) => i % 2 === 0);
  const rightItems = items.filter((_, i) => i % 2 === 1);

  return (
    <SectionCard className="space-y-3 p-4" aria-busy={loading}>
      {title && (
        <h2 className="text-base font-bold text-foreground">{title}</h2>
      )}

      <div className="flex gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {loading
            ? leftSkeletons.map((_, i) => <EntryPointCardSkeleton key={i} />)
            : leftItems.map((item) => (
              <EntryPointCard key={item.id} data={item} />
            ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {loading
            ? rightSkeletons.map((_, i) => <EntryPointCardSkeleton key={i} />)
            : rightItems.map((item) => (
              <EntryPointCard key={item.id} data={item} />
            ))}
        </div>
      </div>
    </SectionCard>
  );
};

const EntryPointCardSkeleton = () => (
  <div className="overflow-hidden rounded-md border border-slate-200/80 bg-white">
    <div className={cn("aspect-square w-full", PULSE)} />
    <div className="space-y-2 p-3">
      <div className={cn("h-3.5 w-full rounded-full", PULSE)} />
      <div className={cn("h-3 w-2/3 rounded-full", PULSE)} />
    </div>
  </div>
);
