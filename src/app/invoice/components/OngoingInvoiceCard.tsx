"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DraftProgress } from "@/components/ui/DraftProgress";
import { SectionCard } from "@/components/ui/SectionCard";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { Invoice } from "@/lib/types/invoice";
import { cn, formatToIDR } from "@/lib/utils";
import { validateInvoiceStep } from "@/lib/utils/invoice";

/** The wizard steps that can block finishing an invoice (5 is optional, 6 the preview). */
const REQUIRED_STEPS = [1, 2, 3, 4];

/** The first thing still missing decides the hint, the button and the step. */
function getNext(draft: Partial<Invoice>, step: number | undefined) {
  switch (step) {
    case 1:
      return { hint: "Detail invoice belum lengkap", cta: "Lengkapi detail", step };
    case 2:
      return draft.billedBy?.id
        ? { hint: "Penerima belum dipilih", cta: "Pilih penerima", step }
        : { hint: "Pengirim belum dipilih", cta: "Pilih pengirim", step };
    case 3:
      return { hint: "Diskonnya perlu dicek", cta: "Cek item & diskon", step };
    case 4:
      return { hint: "Metode pembayaran belum dipilih", cta: "Pilih metode pembayaran", step };
    default:
      return { hint: "Semua udah lengkap", cta: "Cek & selesaikan", step: 6 };
  }
}

/** The unfinished invoice draft; the invoice counterpart of OngoingSplitBillCard. */
export const OngoingInvoiceCard = () => {
  const draft = useInvoiceStore((state) => state.currentInvoice);

  const missing = REQUIRED_STEPS.filter((step) => !validateInvoiceStep(step, draft).valid);
  const next = getNext(draft, missing[0]);
  const href = `/invoice/create?step=${next.step}`;
  const itemCount = draft.items?.length ?? 0;
  const total = draft.total ?? 0;

  return (
    <SectionCard className="space-y-4 p-4">
      <Link
        href={href}
        className="group flex items-start gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="min-w-0 flex-1 space-y-1">
          <span className="inline-flex rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold text-amber-800">
            Belum selesai
          </span>
          <span className="block truncate text-xl font-bold text-foreground">
            {draft.billedTo?.name ? `Invoice buat ${draft.billedTo.name}` : "Invoice tanpa penerima"}
          </span>
          {draft.invoiceNo && (
            <span className="block truncate text-xs text-muted-foreground">{draft.invoiceNo}</span>
          )}
        </span>
        <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </Link>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold text-muted-foreground">
          Total sementara · {itemCount} item
        </p>
        <p
          className={cn(
            "whitespace-nowrap font-bold tracking-tight text-primary tabular-nums",
            total >= 100_000_000 ? "text-2xl" : "text-3xl",
          )}
        >
          {formatToIDR(total)}
        </p>
      </div>

      <DraftProgress
        label="Kelengkapan invoice"
        hint={next.hint}
        done={REQUIRED_STEPS.length - missing.length}
        total={REQUIRED_STEPS.length}
      />

      <Button asChild className="h-12 w-full font-bold">
        <Link href={href}>{next.cta}</Link>
      </Button>
    </SectionCard>
  );
};
