"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter } from "lucide-react";
import { useWalletStore } from "@/store/useWalletStore";
import { useInvoiceStore } from "@/lib/stores/invoiceStore";
import { useTransactionFilter } from "@/hooks/useTransactionFilter";
import { TransactionFilterBottomSheet } from "@/components/history/TransactionFilterBottomSheet";
import { InvoiceListRow } from "@/components/history/InvoiceListRow";
import { SplitBillListCard, SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { NavInvoiceMiniIcon, NavSplitBillMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { NewInvoiceSpot } from "@/components/illustrations/spot/NewInvoiceSpot";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/SectionCard";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/utils";

type TabId = "split-bill" | "invoice";

const TABS = [
  { id: "split-bill", label: "Split bill", icon: NavSplitBillMiniIcon },
  { id: "invoice", label: "Invoice", icon: NavInvoiceMiniIcon },
];

const LIST_CLASS = "divide-y divide-slate-100";
const OUTLINE_BUTTON_CLASS = "border-slate-200 text-primary shadow-none";
const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

function BillsSkeleton() {
  return (
    <div className={LIST_CLASS} aria-busy="true" aria-label="Memuat split bill">
      {[0, 1, 2, 3].map((i) => (
        <SplitBillRowSkeleton key={i} />
      ))}
    </div>
  );
}

/** Same sections and heights as HistoryTab, for the page's Suspense fallback. */
export function HistoryTabSkeleton() {
  return (
    <>
      <SectionCard className="flex items-center gap-2 p-3">
        <div className={cn("h-12 flex-1 rounded-sm", PULSE)} />
        <div className={cn("h-12 w-12 shrink-0 rounded-sm", PULSE)} />
      </SectionCard>
      <SectionCard className="overflow-hidden">
        <div className="flex h-[52px] items-center px-4 pt-4 pb-1">
          <div className={cn("h-4 w-36 rounded-full", PULSE)} />
        </div>
        <BillsSkeleton />
      </SectionCard>
    </>
  );
}

export const HistoryTab = () => {
  const savedBills = useWalletStore((state) => state.savedBills);
  const isLoading = useWalletStore((state) => state.isLoading);
  const loadError = useWalletStore((state) => state.error);
  const fetchBills = useWalletStore((state) => state.fetchBills);
  const invoiceHistory = useInvoiceStore((state) => state.invoiceHistory);
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState<TabId>(
    searchParams.get("tab") === "invoice" ? "invoice" : "split-bill",
  );
  const isBillTab = activeTab === "split-bill";

  React.useEffect(() => {
    if (isBillTab) fetchBills();
  }, [isBillTab, fetchBills]);

  // Newest first in both tabs
  const bills = React.useMemo(
    () =>
      [...(savedBills || [])].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [savedBills],
  );
  const invoices = React.useMemo(() => [...(invoiceHistory || [])].reverse(), [invoiceHistory]);

  const billFilter = useTransactionFilter({
    data: bills,
    getDate: (bill) => bill?.date || "",
  });
  const invoiceFilter = useTransactionFilter({
    data: invoices,
    getDate: (invoice) => invoice?.createdAt || "",
  });
  const filter = isBillTab ? billFilter : invoiceFilter;

  const noun = isBillTab ? "split bill" : "invoice";
  const total = isBillTab ? bills.length : invoices.length;
  const shown = filter.filteredData.length;
  // With nothing to filter, the empty/loading/error states speak for themselves
  const isFiltered = filter.hasActiveFilters && total > 0;

  const renderList = () => {
    if (shown > 0) {
      return (
        <div className={LIST_CLASS}>
          {isBillTab
            ? billFilter.filteredData.map((bill) => (
                <SplitBillListCard key={bill.id} bill={bill} variant="row" />
              ))
            : invoiceFilter.filteredData.map((invoice) => (
                <InvoiceListRow key={invoice.id} invoice={invoice} />
              ))}
        </div>
      );
    }

    if (isFiltered) {
      return (
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title={`Gak ada ${noun} di tanggal ini`}
          description="Coba pilih rentang tanggal yang lebih panjang."
          action={
            <Button variant="outline" onClick={filter.openFilter} className={OUTLINE_BUTTON_CLASS}>
              Ubah tanggal
            </Button>
          }
        />
      );
    }

    if (isBillTab && isLoading) return <BillsSkeleton />;

    if (isBillTab && loadError) {
      return (
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title="Gagal memuat split bill"
          description="Cek koneksi internet kamu, lalu coba lagi."
          action={
            <Button variant="outline" onClick={() => fetchBills()} className={OUTLINE_BUTTON_CLASS}>
              Coba lagi
            </Button>
          }
        />
      );
    }

    return (
      <SectionMessage
        illustration={
          isBillTab ? (
            <EmptyReceiptSpot className="h-24 w-24" />
          ) : (
            <NewInvoiceSpot className="h-24 w-24" />
          )
        }
        title={`Belum ada ${noun}`}
        description={
          isBillTab
            ? "Split bill yang kamu simpan bakal muncul di sini."
            : "Invoice yang kamu buat bakal muncul di sini."
        }
        action={
          <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
            <Link href={isBillTab ? "/split-bill" : "/invoice/create"}>Buat {noun}</Link>
          </Button>
        }
      />
    );
  };

  return (
    <>
      <SectionCard className="flex items-center gap-2 p-3">
        <SegmentedControl
          options={TABS}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
          className="min-w-0 flex-1 p-0"
        />
        <button
          type="button"
          onClick={filter.openFilter}
          disabled={total === 0}
          aria-label={isFiltered ? "Filter tanggal, sedang aktif" : "Filter tanggal"}
          className={cn(
            "relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
            isFiltered
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-slate-200/80 bg-white text-slate-600 enabled:hover:bg-slate-50 enabled:active:bg-slate-100",
          )}
        >
          <Filter className="h-5 w-5" aria-hidden />
          {isFiltered && (
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-primary ring-2 ring-white" />
          )}
        </button>
      </SectionCard>

      <SectionCard
        role="tabpanel"
        aria-label={isBillTab ? "Split bill" : "Invoice"}
        className="overflow-hidden"
      >
        {/* Top-aligned, so the title stays put when the filter summary appears */}
        <div className="flex items-start justify-between gap-3 px-4 pt-5 pb-2">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground">Semua {noun}</h2>
            {isFiltered && (
              <p className="text-xs text-muted-foreground" aria-live="polite">
                {shown} dari {total} · {filter.getFilterSummary()}
              </p>
            )}
          </div>
          {isFiltered ? (
            <button
              type="button"
              onClick={filter.resetFilter}
              className="relative -mt-1 h-8 shrink-0 cursor-pointer rounded-full bg-primary/5 px-3 text-xs font-bold text-primary transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:bg-primary/10"
            >
              Hapus filter
            </button>
          ) : (
            total > 0 && (
              <span className="shrink-0 text-xs font-semibold leading-6 text-muted-foreground">
                {total} {noun}
              </span>
            )
          )}
        </div>
        {renderList()}
      </SectionCard>

      <TransactionFilterBottomSheet
        isOpen={filter.isFilterOpen}
        onClose={filter.closeFilter}
        onApplyFilter={filter.applyFilter}
        onResetFilter={filter.resetFilter}
        currentFilters={filter.filters}
      />
    </>
  );
};
