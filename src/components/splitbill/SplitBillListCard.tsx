"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn, formatToIDR } from "@/lib/utils";
import { SavedBill } from "@/store/useWalletStore";
import { resolveImageUrl } from "@/components/splitbill/UploadedStrukSection";
import { NavSplitBillMiniIcon } from "@/components/illustrations/icons/MiniIcons";

interface SplitBillListCardProps {
  bill: SavedBill;
  /** Defaults to the member history detail route. */
  href?: string;
  /**
   * "card": stands on its own (default).
   * "row": no frame, for a `divide-y` list inside one section.
   */
  variant?: "card" | "row";
}

const ROW_CLASS = "flex items-center gap-3 px-4 py-3";

/** Shared with other rows that sit in the same kind of list (e.g. invoices). */
export const LIST_ROW_LINK_CLASS = cn(
  ROW_CLASS,
  "transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
);
export const LIST_ROW_TILE_CLASS =
  "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-slate-200/80 bg-slate-50";

// Single "recent split bill" row — thumbnail (or icon fallback once the
// backend-hosted receipt image expires/is deleted) + activity info + amount.
// Reused across the member history list, the split bill panel, and the member
// home "Split Bill Terbaru" section.
export function SplitBillListCard({ bill, href, variant = "card" }: SplitBillListCardProps) {
  const [isThumbnailBroken, setIsThumbnailBroken] = React.useState(false);
  const thumbnailUrl = bill.receiptImages?.[0]?.url;

  const row = (
    <Link
      href={href ?? `/member/history/split-bill/${bill.id}`}
      className={LIST_ROW_LINK_CLASS}
    >
      {/* Receipt photo preview; the icon stands in when there is none */}
      <span className={LIST_ROW_TILE_CLASS}>
        {thumbnailUrl && !isThumbnailBroken ? (
          <img
            src={resolveImageUrl(thumbnailUrl)}
            alt=""
            className="h-full w-full object-cover"
            onError={() => setIsThumbnailBroken(true)}
          />
        ) : (
          <NavSplitBillMiniIcon className="h-7 w-7" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">
          {bill.activityName || "Split bill tanpa nama"}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {(bill?.people || []).length} orang · {(bill?.expenses || []).length} item
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-bold text-foreground tabular-nums">
          {formatToIDR(bill?.totalAmount || 0)}
        </span>
        <span className="block text-xs text-muted-foreground">
          {new Date(bill?.date || "").toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );

  if (variant === "row") return row;
  return <Card className="overflow-hidden">{row}</Card>;
}

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

/** Placeholder for the "row" variant, same height and columns. */
export function SplitBillRowSkeleton() {
  return (
    <div className={ROW_CLASS}>
      <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
      <div className="flex-1 space-y-2">
        <div className={cn("h-3.5 w-28 rounded-full", PULSE)} />
        <div className={cn("h-3 w-20 rounded-full", PULSE)} />
      </div>
      <div className="flex flex-col items-end space-y-2">
        <div className={cn("h-3.5 w-20 rounded-full", PULSE)} />
        <div className={cn("h-3 w-16 rounded-full", PULSE)} />
      </div>
      <div className="h-4 w-4 shrink-0" />
    </div>
  );
}
