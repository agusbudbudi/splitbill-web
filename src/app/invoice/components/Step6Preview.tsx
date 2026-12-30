"use client";

import { InvoiceContent } from "@/components/history/InvoiceDetail";
import type { Invoice } from "@/lib/types/invoice";

/** The same page the finished invoice gets, so there are no surprises after saving. */
export function Step6Preview({ invoice }: { invoice: Partial<Invoice> }) {
  return <InvoiceContent isDraft invoice={{ ...invoice, items: invoice.items ?? [] } as Invoice} />;
}
