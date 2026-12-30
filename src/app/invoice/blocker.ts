import type { Invoice } from "@/lib/types/invoice";
import { validateInvoiceStep } from "@/lib/utils/invoice";

/** The forms that open on top of the wizard. */
export type InvoiceSheet = "by" | "to" | "item" | "method";

export interface InvoiceSheetProps {
  sheet: InvoiceSheet | null;
  onSheetChange: (sheet: InvoiceSheet | null) => void;
}

/** Ids of what the footer button leads to when something is missing. */
export const TARGET = {
  invoiceDate: "invoice-date",
  dueDate: "invoice-due-date",
  by: "invoice-by",
  to: "invoice-to",
  items: "invoice-items",
  discount: "invoice-discount",
  methods: "invoice-methods",
} as const;

export interface InvoiceBlocker {
  step: number;
  /** Footer button label: what to do about it. */
  label: string;
  targetId: string;
  /** Form to open when there is nothing to pick from yet. */
  sheet?: InvoiceSheet;
}

function getStepBlocker(step: number, invoice: Partial<Invoice>): InvoiceBlocker | null {
  // One source of truth with the draft card on the invoice home
  if (validateInvoiceStep(step, invoice).valid) return null;

  switch (step) {
    case 1:
      if (!invoice.invoiceDate) return { step, label: "Isi tanggal invoice", targetId: TARGET.invoiceDate };
      if (!invoice.dueDate) return { step, label: "Isi jatuh tempo", targetId: TARGET.dueDate };
      return { step, label: "Cek jatuh tempo", targetId: TARGET.dueDate };
    case 2:
      return invoice.billedBy?.id
        ? { step, label: "Pilih penerima", targetId: TARGET.to, sheet: "to" }
        : { step, label: "Pilih pengirim", targetId: TARGET.by, sheet: "by" };
    case 3:
      return invoice.items?.length
        ? { step, label: "Cek diskonnya", targetId: TARGET.discount }
        : { step, label: "Tambah item", targetId: TARGET.items, sheet: "item" };
    default:
      return { step, label: "Pilih metode pembayaran", targetId: TARGET.methods, sheet: "method" };
  }
}

/** The first thing missing on this step; on the last step, anywhere before it. */
export function getInvoiceBlocker(step: number, invoice: Partial<Invoice>): InvoiceBlocker | null {
  if (step === 5) return null;
  for (const s of step === 6 ? [1, 2, 3, 4] : [step]) {
    const blocker = getStepBlocker(s, invoice);
    if (blocker) return blocker;
  }
  return null;
}
