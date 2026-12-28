"use client";

import React, { useRef, useState, useEffect } from "react";
import { SocialSplitBillReceipt } from "./SocialSplitBillReceipt";
import {
  BillBalances,
  SettlementInstruction,
} from "@/hooks/useBillCalculations";
import { Share2, Copy, Loader2 } from "lucide-react";
import { PaymentMethod } from "@/store/useWalletStore";

interface SocialReceiptPreviewBannerProps {
  activityName: string;
  people: string[];
  totalSpent: number;
  settlementInstructions: SettlementInstruction[];
  balances: BillBalances;
  badges: Record<string, string[]>;
  selectedMethods?: PaymentMethod[];
  expenses?: any[];
  additionalExpenses?: any[];
  onShareClick?: () => void;
  onCopyLink?: () => void;
  isSharing?: boolean;
}

export const SocialReceiptPreviewBanner = ({
  activityName,
  people,
  totalSpent,
  settlementInstructions,
  balances,
  badges,
  selectedMethods = [],
  expenses = [],
  additionalExpenses = [],
  onShareClick,
  onCopyLink,
  isSharing = false,
}: SocialReceiptPreviewBannerProps) => {
  const RECEIPT_WIDTH = 1080;
  const PREVIEW_HEIGHT = 280;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0); // 0 = not measured yet

  useEffect(() => {
    if (!containerRef.current) return;

    const measure = () => {
      if (containerRef.current) {
        const w = containerRef.current.offsetWidth;
        if (w > 0) setScale(w / RECEIPT_WIDTH);
      }
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // How tall the receipt content should be before fade (unscaled)
  const visibleReceiptHeight = scale > 0 ? PREVIEW_HEIGHT / scale : 0;

  // Preview of the share image (its top part, faded out) + the two share
  // actions. No card of its own: the parent section frames it.
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white">
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden"
          style={{ height: `${PREVIEW_HEIGHT}px` }}
          aria-hidden
        >
          {scale > 0 && (
            <div
              style={{
                width: `${RECEIPT_WIDTH}px`,
                height: `${visibleReceiptHeight}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                overflow: "hidden",
                pointerEvents: "none",
                userSelect: "none",
              }}
            >
              <SocialSplitBillReceipt
                data={{
                  people,
                  activityName,
                  totalSpent,
                  settlementInstructions,
                  balances,
                  badges,
                  selectedMethods,
                  expenses,
                  additionalExpenses,
                }}
              />
            </div>
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
        <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white">
          Preview gambar
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onShareClick}
          disabled={isSharing}
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-sm font-bold text-white transition-all active:scale-[0.98] disabled:opacity-70 cursor-pointer"
        >
          {isSharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
          {isSharing ? "Menyiapkan..." : "Bagikan gambar"}
        </button>
        <button
          type="button"
          onClick={onCopyLink}
          className="flex h-12 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white text-sm font-bold text-primary transition-all hover:bg-primary/5 active:scale-[0.98] cursor-pointer"
        >
          <Copy className="h-4 w-4" />
          Salin link
        </button>
      </div>
    </div>
  );
};
