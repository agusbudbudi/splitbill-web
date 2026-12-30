import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn, formatToIDR } from "@/lib/utils";
import type { Invoice } from "@/lib/types/invoice";
import { NavInvoiceMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import {
  LIST_ROW_LINK_CLASS,
  LIST_ROW_TILE_CLASS,
} from "@/components/splitbill/SplitBillListCard";

/** Invoice counterpart of SplitBillListCard's "row" variant, for a `divide-y` list. */
export function InvoiceListRow({ invoice }: { invoice: Invoice }) {
  const isPaid = invoice.status === "paid";

  return (
    <Link href={`/member/history/invoice/${invoice.id}`} className={LIST_ROW_LINK_CLASS}>
      <span className={LIST_ROW_TILE_CLASS}>
        <NavInvoiceMiniIcon className="h-7 w-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">
          {invoice.invoiceNo || "Invoice tanpa nomor"}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {invoice.billedTo?.name ? `Ke ${invoice.billedTo.name}` : "Penerima belum diisi"}
        </span>
        <span
          className={cn(
            "mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold",
            isPaid ? "bg-slate-100 text-slate-600" : "bg-amber-200/80 text-amber-800",
          )}
        >
          {isPaid ? "Lunas" : "Belum dibayar"}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-bold text-foreground tabular-nums">
          {formatToIDR(invoice.total || 0)}
        </span>
        <span className="block text-xs text-muted-foreground">
          {new Date(invoice.createdAt || "").toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
