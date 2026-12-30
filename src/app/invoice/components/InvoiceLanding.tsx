"use client";

import React from "react";
import Link from "next/link";
import { InvoiceListRow } from "@/components/history/InvoiceListRow";
import {
  NavInvoiceMiniIcon,
  ShareMiniIcon,
  TransferMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";
import { NewInvoiceSpot } from "@/components/illustrations/spot/NewInvoiceSpot";
import { Button } from "@/components/ui/Button";
import { FLAT_GAP, SectionCard, useFlatSections } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import { cn, formatToIDR } from "@/lib/utils";
import { BilledToShortcut } from "./BilledToShortcut";
import { OngoingInvoiceCard } from "./OngoingInvoiceCard";

const RECENT_COUNT = 3;

const FEATURES = [
  {
    icon: <ShareMiniIcon className="h-9 w-9" hue="green" />,
    title: "Pakai logo sendiri",
    description: "Pasang logo dan identitas usahamu.",
  },
  {
    icon: <TransferMiniIcon className="h-9 w-9" />,
    title: "Info pembayaran jelas",
    description: "Rekening atau e-wallet kamu ikut tercantum.",
  },
  {
    icon: <NavInvoiceMiniIcon className="h-9 w-9" />,
    title: "Jadi PDF",
    description: "Download, lalu tinggal kirim ke klien.",
  },
];

/**
 * Invoice home, used by /member/invoice and the public /invoice page. Flat
 * sections on mobile inside a FlatSectionsProvider, ordinary cards elsewhere.
 */
export const InvoiceLanding = () => {
  const flat = useFlatSections();
  const invoiceHistory = useInvoiceStore((state) => state.invoiceHistory);
  const hasDraft = useInvoiceStore((state) => (state.currentInvoice.items?.length ?? 0) > 0);

  const invoiceCount = invoiceHistory.length;
  const recentInvoices = [...invoiceHistory].reverse().slice(0, RECENT_COUNT);
  const totalValue = invoiceHistory.reduce((sum, inv) => sum + (inv.total || 0), 0);

  return (
    <div className={cn("space-y-4", flat && FLAT_GAP)}>
      {/* The draft in progress, or a way to start one */}
      {hasDraft ? (
        <OngoingInvoiceCard />
      ) : (
        <SectionCard className="space-y-4 p-4">
          <div className="flex items-center gap-3">
            <NewInvoiceSpot className="h-16 w-16" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <h2 className="text-base font-bold text-foreground">Buat invoice baru</h2>
              <p className="text-xs text-muted-foreground">
                Isi item dan penerimanya, totalnya dihitung otomatis.
              </p>
            </div>
          </div>
          <Button asChild className="h-12 w-full font-bold">
            <Link href="/invoice/create?step=1">Buat invoice</Link>
          </Button>
        </SectionCard>
      )}

      {invoiceCount > 0 && (
        <SectionCard className="overflow-hidden">
          <SectionHeader title="Invoice terbaru" href="/member/history?tab=invoice" />
          <div className="divide-y divide-slate-100">
            {recentInvoices.map((invoice) => (
              <InvoiceListRow key={invoice.id} invoice={invoice} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3">
            <span className="text-xs font-semibold text-muted-foreground">
              Total {invoiceCount} invoice
            </span>
            <span className="text-sm font-bold text-foreground tabular-nums">
              {formatToIDR(totalValue)}
            </span>
          </div>
        </SectionCard>
      )}

      <BilledToShortcut />

      {/* First visit only: what an invoice here can do */}
      {invoiceCount === 0 && !hasDraft && (
        <SectionCard className="space-y-4 p-4">
          <h2 className="text-base font-bold text-foreground">Yang kamu dapat</h2>
          <ul className="space-y-4">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-center gap-3">
                {feature.icon}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
};
