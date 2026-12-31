import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LIST_ROW_LINK_CLASS, LIST_ROW_TILE_CLASS } from "@/components/splitbill/SplitBillListCard";
import type { SplitLaterBucket } from "@/store/useSplitLaterStore";
import { cn } from "@/lib/utils";

export interface BucketStats {
  total: number;
  pending: number;
  completed: number;
}

/** "3 orang · 5 struk", or what the bucket still has none of. */
export const describeBucket = (participantCount: number, receiptCount: number) =>
  [
    participantCount > 0 ? `${participantCount} orang` : "Belum ada teman",
    receiptCount > 0 ? `${receiptCount} struk` : "belum ada struk",
  ].join(" · ");

/** One Split Later in a `divide-y` list. Same columns as the split bill rows. */
export function BucketRow({ bucket, stats, href }: { bucket: SplitLaterBucket; stats: BucketStats; href: string }) {
  const isDone = bucket.status === "done" || (stats.total > 0 && stats.pending === 0);

  return (
    <Link href={href} className={LIST_ROW_LINK_CLASS}>
      <span className={cn(LIST_ROW_TILE_CLASS, "text-2xl")} aria-hidden>
        {bucket.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{bucket.title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {describeBucket(bucket.participants.length, stats.total)}
        </span>
      </span>
      {isDone ? (
        <span className="shrink-0 text-xs text-muted-foreground">Selesai</span>
      ) : (
        stats.pending > 0 && (
          <span className="shrink-0 rounded-full bg-amber-100/70 px-2 py-0.5 text-[11px] font-bold text-amber-800">
            {stats.pending} belum<span className="max-[359px]:sr-only"> di-split</span>
          </span>
        )
      )}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
