"use client";

import React from "react";
import { VisualFlowPreview } from "@/components/home/VisualFlowPreview";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { SplitBillListCard, SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { useWalletStore } from "@/store/useWalletStore";

const BILL_COUNT = 2;

/** The latest split bills, or how to make the first one when there are none. */
export const HomeBillsSection = () => {
  // Bills are fetched by MemberSidebarNav, which the member layout always mounts
  const savedBills = useWalletStore((state) => state.savedBills);
  const isLoading = useWalletStore((state) => state.isLoading);
  const loadError = useWalletStore((state) => state.error);
  const fetchBills = useWalletStore((state) => state.fetchBills);

  const latestBills = [...savedBills]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, BILL_COUNT);

  if (latestBills.length === 0 && !isLoading && !loadError) return <VisualFlowPreview />;

  return (
    <SectionCard className="overflow-hidden">
      <SectionHeader
        title="Split bill terbaru"
        href={latestBills.length > 0 ? "/member/history" : undefined}
      />
      {latestBills.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {latestBills.map((bill) => (
            <SplitBillListCard key={bill.id} bill={bill} variant="row" />
          ))}
        </div>
      ) : isLoading ? (
        <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Memuat split bill terbaru">
          {Array.from({ length: BILL_COUNT }, (_, i) => (
            <SplitBillRowSkeleton key={i} />
          ))}
        </div>
      ) : (
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title="Gagal memuat split bill"
          description="Cek koneksi internet kamu, lalu coba lagi."
          action={
            <Button
              variant="outline"
              onClick={() => fetchBills()}
              className="border-slate-200 text-primary shadow-none"
            >
              Coba lagi
            </Button>
          }
        />
      )}
    </SectionCard>
  );
};
