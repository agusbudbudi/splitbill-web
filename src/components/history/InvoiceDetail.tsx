"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { NavInvoiceMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { OrderInfoRow } from "@/components/profile/orders/OrderInfo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FLAT_GAP, SectionCard } from "@/components/ui/SectionCard";
import { PaymentMethodsSection } from "@/components/wallet/PaymentMethodsSection";
import { useIsHydrated } from "@/hooks/useClientOnly";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import type { BilledEntity, Invoice, PaymentMethod as InvoicePaymentMethod } from "@/lib/types/invoice";
import { cn, formatDate, getFriendAvatarUrl } from "@/lib/utils";
import { formatToIDR } from "@/lib/utils/invoice";
import type { PaymentMethod as WalletPaymentMethod } from "@/store/useWalletStore";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";
const RICH_TEXT = "break-words [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:list-disc [&_ul]:pl-4";

/** The rich text editor leaves "<p><br></p>" behind when it is emptied. */
const hasText = (html?: string) => !!html?.replace(/<[^>]*>|&nbsp;/g, "").trim();

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-base font-bold text-foreground">{children}</h2>
);

const InvoiceSummary = ({ invoice, floating }: { invoice: Invoice; floating?: boolean }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const Wrapper = floating ? Card : SectionCard;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // @react-pdf/renderer is ~480 KB; load it only when the user downloads
      const { downloadInvoicePDF } = await import("@/lib/utils/pdfGenerator");
      await downloadInvoicePDF(invoice, `Invoice-${invoice.invoiceNo || "Draft"}.pdf`);
      toast.success("PDF invoice udah didownload");
    } catch (error) {
      console.error("Failed to download invoice:", error);
      toast.error("PDF gagal dibuat. Cek koneksi internet kamu, lalu coba lagi.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Wrapper className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-slate-200/80 bg-slate-50">
          <NavInvoiceMiniIcon className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="line-clamp-2 break-words text-lg font-bold text-foreground">
            {invoice.invoiceNo || "Invoice tanpa nomor"}
          </h1>
          <p className="text-xs text-muted-foreground">{formatDate(invoice.invoiceDate || invoice.createdAt)}</p>
        </div>
        <InvoiceStatusBadge status={invoice.status} className="shrink-0" />
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs text-muted-foreground">Total tagihan</p>
        <p className="break-words text-3xl font-bold tracking-tight text-primary tabular-nums">
          {formatToIDR(invoice.total || 0)}
        </p>
        {invoice.dueDate && (
          <p className="mt-1 text-sm font-medium text-foreground">Jatuh tempo {formatDate(invoice.dueDate)}</p>
        )}
      </div>

      <div className="space-y-2">
        <Button onClick={handleDownload} loading={isDownloading} className="h-12 w-full font-bold">
          {!isDownloading && <Download className="mr-2 h-4 w-4" aria-hidden />}
          {isDownloading ? "Menyiapkan PDF..." : "Download PDF"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Invoice ini cuma tersimpan di perangkat ini. Kirim PDF-nya ke penerima.
        </p>
      </div>
    </Wrapper>
  );
};

/** Role on the right of the name and contacts on one line, so two parties stay short. */
const Party = ({ role, entity }: { role: string; entity: BilledEntity | null }) => {
  const contact = [entity?.phone, entity?.email].filter(Boolean).join(" · ");

  return (
    <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={entity?.avatar || getFriendAvatarUrl(entity?.name || role, 80)}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full bg-slate-50 object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 break-words text-sm font-bold text-foreground">{entity?.name || "Belum diisi"}</p>
          <p className="shrink-0 text-xs text-muted-foreground">{role}</p>
        </div>
        {contact && <p className="break-words text-xs text-muted-foreground">{contact}</p>}
        {entity?.address && <p className="break-words text-xs text-muted-foreground">{entity.address}</p>}
      </div>
    </div>
  );
};

/** Invoices keep their own copy of a method, with the owner in `name`. */
const toWalletMethod = (method: InvoicePaymentMethod): WalletPaymentMethod => ({
  id: method.id,
  type: method.type,
  providerName: method.bankName || method.name,
  accountName: method.name,
  accountNumber: method.accountNumber,
  phoneNumber: method.phone,
});

const InvoiceContent = ({ invoice, floatingSummary }: { invoice: Invoice; floatingSummary?: boolean }) => (
  <div className={cn("space-y-4", FLAT_GAP)}>
    <InvoiceSummary invoice={invoice} floating={floatingSummary} />

    <SectionCard className="divide-y divide-slate-100 p-4">
      <Party role="Pengirim" entity={invoice.billedBy} />
      <Party role="Penerima" entity={invoice.billedTo} />
    </SectionCard>

    <SectionCard className="space-y-3 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <SectionTitle>Rincian item</SectionTitle>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">{invoice.items.length} item</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {invoice.items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0">
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold text-foreground">{item.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {item.qty} x {formatToIDR(item.rate)}
              </p>
              {hasText(item.description) && (
                <div
                  className={cn("mt-1 text-xs text-muted-foreground", RICH_TEXT)}
                  dangerouslySetInnerHTML={{ __html: item.description }}
                />
              )}
            </div>
            <p className="shrink-0 text-sm font-medium text-foreground tabular-nums">{formatToIDR(item.amount)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2.5 border-t border-dashed border-slate-200 pt-3">
        {invoice.discountAmount > 0 && (
          <>
            <OrderInfoRow label="Subtotal">{formatToIDR(invoice.subtotal)}</OrderInfoRow>
            <OrderInfoRow label={invoice.discountType === "percent" ? `Diskon ${invoice.discountValue}%` : "Diskon"}>
              <span className="text-emerald-600">-{formatToIDR(invoice.discountAmount)}</span>
            </OrderInfoRow>
          </>
        )}
        <OrderInfoRow label="Total">
          <span className="font-bold">{formatToIDR(invoice.total || 0)}</span>
        </OrderInfoRow>
      </dl>
    </SectionCard>

    <PaymentMethodsSection methods={(invoice.paymentMethods ?? []).map(toWalletMethod)} />

    {(hasText(invoice.tnc) || invoice.footer) && (
      <SectionCard className="space-y-2 p-4">
        <SectionTitle>Catatan</SectionTitle>
        {hasText(invoice.tnc) && (
          <div
            className={cn("text-sm text-foreground", RICH_TEXT)}
            dangerouslySetInnerHTML={{ __html: invoice.tnc }}
          />
        )}
        {invoice.footer && <p className="break-words text-xs text-muted-foreground">{invoice.footer}</p>}
      </SectionCard>
    )}
  </div>
);

const InvoiceSkeleton = ({ floatingSummary }: { floatingSummary?: boolean }) => {
  const Summary = floatingSummary ? Card : SectionCard;
  return (
    <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat detail invoice">
      <Summary className="space-y-4 p-4">
        <div className="flex items-center gap-3">
          <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
          <div className="flex-1 space-y-2">
            <div className={cn("h-4 w-36 rounded-full", PULSE)} />
            <div className={cn("h-3 w-24 rounded-full", PULSE)} />
          </div>
        </div>
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <div className={cn("h-3 w-20 rounded-full", PULSE)} />
          <div className={cn("h-8 w-44 rounded-full", PULSE)} />
        </div>
        <div className={cn("h-12 w-full rounded-sm", PULSE)} />
      </Summary>
      {[2, 3].map((rows) => (
        <SectionCard key={rows} className="space-y-3 p-4">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex justify-between py-1.5">
              <div className={cn("h-3 w-28 rounded-full", PULSE)} />
              <div className={cn("h-3 w-20 rounded-full", PULSE)} />
            </div>
          ))}
        </SectionCard>
      ))}
    </div>
  );
};

const InvoiceNotFound = ({ listHref }: { listHref: string }) => (
  <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
    <BillNotFoundSpot className="h-28 w-28" />
    <h1 className="mt-2 text-lg font-bold text-foreground">Invoice gak ketemu</h1>
    <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
      Invoice cuma tersimpan di perangkat dan browser tempat kamu membuatnya. Coba buka dari sana.
    </p>
    <div className="mt-5 flex w-full max-w-[300px] flex-col gap-2">
      <Button asChild className="h-12 w-full font-bold">
        <Link href={listHref}>Ke daftar invoice</Link>
      </Button>
      <Button asChild variant="outline" className="h-12 w-full border-slate-200 font-bold shadow-none">
        <Link href="/invoice/create?step=1">Buat invoice baru</Link>
      </Button>
    </div>
  </SectionCard>
);

interface InvoiceDetailProps {
  id: string;
  /** Where the invoice list lives for this visitor. */
  listHref: string;
  /** Keep the summary a card on phones, for on top of the blue gradient. */
  floatingSummary?: boolean;
}

/** Goes inside a FlatSectionsProvider. Used by the public and the member page. */
export function InvoiceDetail({ id, listHref, floatingSummary }: InvoiceDetailProps) {
  // Invoices live in localStorage, which the server render can't see
  const isHydrated = useIsHydrated();
  const invoice = useInvoiceStore((state) => state.invoiceHistory.find((inv) => inv.id === id));

  if (!isHydrated) return <InvoiceSkeleton floatingSummary={floatingSummary} />;
  if (!invoice) return <InvoiceNotFound listHref={listHref} />;
  return <InvoiceContent invoice={invoice} floatingSummary={floatingSummary} />;
}
