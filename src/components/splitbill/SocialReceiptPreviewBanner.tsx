"use client";

import React, { useRef, useState, useEffect } from "react";
import { SocialSplitBillReceipt } from "./SocialSplitBillReceipt";
import {
  BillBalances,
  SettlementInstruction,
} from "@/hooks/useBillCalculations";
import { Share2, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
  /** Return the promise, so the button shows its spinner until it is done. */
  onShareClick?: () => Promise<void> | void;
  onCopyLink?: () => void;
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
        <Button
          type="button"
          onClick={onShareClick}
          loadingText="Menyiapkan..."
          className="h-12 gap-2 px-3 font-bold"
        >
          <Share2 className="h-4 w-4" />
          Bagikan gambar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCopyLink}
          className="h-12 gap-2 border-slate-200 px-3 font-bold text-primary shadow-none"
        >
          <Copy className="h-4 w-4" />
          Salin link
        </Button>
      </div>
    </div>
  );
};
