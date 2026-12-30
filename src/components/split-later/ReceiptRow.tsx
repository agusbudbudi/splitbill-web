"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, ImageOff, Trash2 } from "lucide-react";
import { LIST_ROW_TILE_CLASS } from "@/components/splitbill/SplitBillListCard";
import type { BucketReceipt } from "@/store/useSplitLaterStore";
import { cn, formatToIDR } from "@/lib/utils";

const formatDay = (date: string) => new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

export const getReceiptName = (receipt: BucketReceipt) =>
  receipt.merchant || receipt.notes || `Struk ${formatDay(receipt.createdAt)}`;

interface ReceiptRowProps {
  receipt: BucketReceipt;
  /** Where the split bill made from this receipt lives, once there is one. */
  billHref?: string;
  onProcess: () => void;
  onDelete: () => void;
  onView: () => void;
  /** Verified server-side (bypasses browser image cache): the file no longer exists in storage. */
  forceDeleted?: boolean;
}

/** One receipt: photo, what came out of it, and "Split" while it still has to be split. */
export function ReceiptRow({ receipt, billHref, onProcess, onDelete, onView, forceDeleted = false }: ReceiptRowProps) {
  const isPending = receipt.status === "pending";
  const [imgErrored, setImgErrored] = useState(false);
  const isPhotoGone = forceDeleted || imgErrored;
  const name = getReceiptName(receipt);

  const info = (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-bold text-foreground">{name}</span>
      {isPending ? (
        <span className="block text-xs text-muted-foreground">
          {isPhotoGone ? "Fotonya udah kehapus, upload ulang ya" : "Belum di-split"}
        </span>
      ) : (
        <span className="flex items-center gap-1 text-xs text-emerald-600">
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Selesai
          {!!receipt.totalAmount && (
            <span className="text-muted-foreground tabular-nums">· {formatToIDR(receipt.totalAmount)}</span>
          )}
        </span>
      )}
    </span>
  );

  return (
    <li className="flex items-center gap-1 py-3 pl-4 pr-2">
      {isPhotoGone ? (
        <span className={cn(LIST_ROW_TILE_CLASS, "text-muted-foreground")}>
          <ImageOff className="h-5 w-5" aria-hidden />
        </span>
      ) : (
        <button
          type="button"
          onClick={onView}
          aria-label={`Lihat foto ${name}`}
          className={cn(
            LIST_ROW_TILE_CLASS,
            "cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-primary",
          )}
        >
          <img
            src={receipt.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImgErrored(true)}
            className="h-full w-full object-cover"
          />
        </button>
      )}

      {billHref ? (
        <Link
          href={billHref}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-sm px-2 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary"
        >
          {info}
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        </Link>
      ) : (
        <div className="flex min-h-12 min-w-0 flex-1 items-center gap-2 px-2">{info}</div>
      )}

      {isPending && !isPhotoGone && (
        <button
          type="button"
          onClick={onProcess}
          aria-label={`Split ${name}`}
          className="relative h-8 shrink-0 cursor-pointer rounded-full bg-primary/10 px-4 text-xs font-bold text-primary transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:bg-primary/15 active:scale-95"
        >
          Split
        </button>
      )}
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Hapus ${name}`}
        className="flex h-11 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </li>
  );
}
