"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { SectionCard } from "@/components/ui/SectionCard";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import { generateAvatarUrl } from "@/lib/utils/invoice";

const ITEM_CLASS =
  "flex w-[72px] shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-sm py-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none";
const NAME_CLASS = "w-full truncate text-center text-[11px] font-semibold text-foreground";

/** Start an invoice for someone billed before, or for someone new. */
export const BilledToShortcut = () => {
  const router = useRouter();
  const billedToList = useInvoiceStore((state) => state.billedToList);
  const hasDraft = useInvoiceStore((state) => (state.currentInvoice.items?.length ?? 0) > 0);
  const selectBilledTo = useInvoiceStore((state) => state.selectBilledTo);
  const resetInvoice = useInvoiceStore((state) => state.resetInvoice);
  const setCurrentStep = useInvoiceStore((state) => state.setCurrentStep);
  const generateInvoiceNo = useInvoiceStore((state) => state.generateInvoiceNo);
  // Waiting for a go-ahead to drop the draft; index null = someone new
  const [pending, setPending] = React.useState<{ index: number | null } | null>(null);

  const start = (index: number | null) => {
    resetInvoice();
    // This skips step 1, which is where the number is normally generated
    generateInvoiceNo("INV-");
    if (index !== null) selectBilledTo(index);
    setCurrentStep(2);
    router.push("/invoice/create?step=2");
  };

  const handleSelect = (index: number | null) => {
    if (hasDraft) setPending({ index });
    else start(index);
  };

  if (!billedToList || billedToList.length === 0) return null;

  return (
    <SectionCard className="space-y-3 overflow-hidden p-4">
      <div className="space-y-0.5">
        <h2 className="text-base font-bold text-foreground">Tagih siapa?</h2>
        <p className="text-xs text-muted-foreground">Pilih penerima buat langsung bikin invoice baru.</p>
      </div>

      <div className="-mx-4 flex gap-1 overflow-x-auto px-3 scrollbar-hide">
        <button
          type="button"
          onClick={() => handleSelect(null)}
          aria-label="Bikin invoice buat penerima baru"
          className={ITEM_CLASS}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-primary">
            <Plus className="h-5 w-5" aria-hidden />
          </span>
          <span className={NAME_CLASS}>Baru</span>
        </button>

        {billedToList.map((billedTo, index) => (
          <button
            key={billedTo.id}
            type="button"
            onClick={() => handleSelect(index)}
            aria-label={`Bikin invoice buat ${billedTo.name}`}
            className={ITEM_CLASS}
          >
            <img
              src={billedTo.avatar || generateAvatarUrl(billedTo.name)}
              alt=""
              className="h-12 w-12 rounded-full border border-slate-200/80 bg-slate-50 object-cover"
            />
            <span className={NAME_CLASS}>{billedTo.name}</span>
          </button>
        ))}
      </div>

      <ConfirmationModal
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) start(pending.index);
        }}
        title="Ganti invoice yang belum selesai?"
        description="Item yang udah kamu isi di invoice itu bakal hilang."
        icon={FileText}
        confirmText="Ya, ganti"
        tone="danger"
      />
    </SectionCard>
  );
};
