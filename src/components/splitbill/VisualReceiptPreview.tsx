"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { ReceiptText } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReceiptImageViewer } from "./ReceiptImageViewer";

interface VisualReceiptPreviewProps {
  bottomClass?: string;
}

/**
 * "Lihat struk": a floating button in the split bill wizard that opens the
 * scanned receipt photos in the shared ReceiptImageViewer.
 */
export const VisualReceiptPreview = ({ bottomClass = "bottom-24" }: VisualReceiptPreviewProps) => {
  const { scannedReceiptImages } = useSplitBillStore();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const close = useCallback(() => setOpenIndex(null), []);

  const images = useMemo(
    () => (scannedReceiptImages ?? []).map((src, i) => ({ src, alt: `Struk ${i + 1}` })),
    [scannedReceiptImages],
  );
  const count = images.length;

  if (count === 0) return null;

  return (
    <>
      <div className={cn("fixed left-4 z-40 md:left-[calc(50vw-300px+16px)]", bottomClass)}>
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          aria-label={`Lihat struk (${count} foto)`}
          title="Lihat struk"
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-[0_4px_14px_rgba(71,159,234,0.35)] transition-transform active:scale-95 cursor-pointer"
        >
          <ReceiptText className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-primary px-1 text-[10px] font-black leading-none text-white tabular-nums">
            {count}
          </span>
        </button>
      </div>

      <ReceiptImageViewer images={images} openIndex={openIndex} onClose={close} />
    </>
  );
};
