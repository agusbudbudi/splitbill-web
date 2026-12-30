"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ReceiptImagePicker } from "@/components/splitbill/ReceiptImagePicker";
import { ReceiptImageViewer } from "@/components/splitbill/ReceiptImageViewer";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { splitLaterLocalApi } from "@/lib/api/split-later";
import type { BucketReceipt } from "@/store/useSplitLaterStore";
import { getReceiptName, ReceiptRow } from "./ReceiptRow";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

interface ReceiptListProps {
  receipts: BucketReceipt[];
  /** Base of the split bill detail route, e.g. `/member/history/split-bill`. */
  billBasePath: string;
  onProcess: (receipt: BucketReceipt) => void;
  onDelete: (receiptId: string) => void;
  /** Resolves to whether the photo was saved. */
  onUpload: (file: File) => Promise<boolean>;
  isUploading: boolean;
}

/** The receipts of a bucket. Without any, the camera area takes their place. */
export function ReceiptList({ receipts, billBasePath, onProcess, onDelete, onUpload, isUploading }: ReceiptListProps) {
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewIndex, setViewIndex] = useState<number | null>(null);
  const receiptUrlsKey = receipts.map((r) => `${r.id}:${r.imageUrl}`).join("|");

  // On (re)load, verify each receipt's image still exists on storage — a manual
  // delete from the Vercel Blob dashboard leaves the browser's image cache
  // unaware, so <img onError> alone won't catch it until cache expires.
  useEffect(() => {
    if (receipts.length === 0) return;
    let cancelled = false;

    splitLaterLocalApi
      .checkImages(receipts.map((r) => r.imageUrl))
      .then((data) => {
        if (cancelled) return;
        const missingUrls = new Set(data.results.filter((r) => !r.exists).map((r) => r.url));
        setDeletedIds(new Set(receipts.filter((r) => missingUrls.has(r.imageUrl)).map((r) => r.id)));
      })
      .catch((err) => console.error("Failed to verify receipt images:", err));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receiptUrlsKey]);

  const handleFileSelect = async (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Formatnya gak didukung, pakai JPG, PNG, atau WebP");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Fotonya kegedean, maksimal 10 MB");
      return;
    }
    if (await onUpload(file)) setIsAddOpen(false);
  };

  const picker = (
    <ReceiptImagePicker
      image={null}
      onFileSelect={(file) => handleFileSelect(file)}
      onRemove={() => {}}
      isLoading={isUploading}
    />
  );

  if (receipts.length === 0) {
    return (
      <div className="space-y-3 px-4 pb-4 pt-1">
        <div className="space-y-0.5">
          <h2 className="text-base font-bold text-foreground">Tambah struk pertama</h2>
          <p className="text-xs text-muted-foreground">Fotonya disimpan 7 hari, jadi split sebelum itu ya.</p>
        </div>
        {picker}
      </div>
    );
  }

  return (
    <>
      <div>
        <div className="flex items-start justify-between gap-3 px-4 pb-1 pt-1">
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-base font-bold text-foreground">Daftar struk</h2>
            <p className="text-xs text-muted-foreground">Fotonya cuma disimpan 7 hari</p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="relative flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary/5 pl-2 pr-3 text-xs font-bold text-primary transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:bg-primary/10"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Tambah struk
          </button>
        </div>
        <ul className="divide-y divide-slate-100">
          {receipts.map((receipt, index) => (
            <ReceiptRow
              key={receipt.id}
              receipt={receipt}
              billHref={
                receipt.status === "completed" && receipt.splitBillId
                  ? `${billBasePath}/${receipt.splitBillId}`
                  : undefined
              }
              onProcess={() => onProcess(receipt)}
              onDelete={() => onDelete(receipt.id)}
              onView={() => setViewIndex(index)}
              forceDeleted={deletedIds.has(receipt.id)}
            />
          ))}
        </ul>
      </div>

      <BottomSheet isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Tambah struk">
        <div className="space-y-3">{picker}</div>
      </BottomSheet>

      <ReceiptImageViewer
        images={receipts.map((r) => ({ src: r.imageUrl, alt: getReceiptName(r) }))}
        openIndex={viewIndex}
        onClose={() => setViewIndex(null)}
      />
    </>
  );
}
