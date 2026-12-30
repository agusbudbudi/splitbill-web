"use client";

import React from "react";
import { OngoingSplitBillCard } from "@/components/home/OngoingSplitBillCard";
import { AIScanEncourageBanner } from "@/components/home/AIScanEncourageBanner";
import { PromoBanner } from "@/components/ui/PromoBanner";
import { Button } from "@/components/ui/Button";
import {
  FLAT_GAP,
  FlatSectionsProvider,
  MEMBER_PANEL_BLEED,
  SectionCard,
} from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { SplitBillListCard, SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { useWalletStore } from "@/store/useWalletStore";
import { cn } from "@/lib/utils";

export function SplitBillPanel() {
  // Bills are fetched by MemberSidebarNav, which the member layout always mounts
  const savedBills = useWalletStore((state) => state.savedBills);
  const isLoading = useWalletStore((state) => state.isLoading);
  const loadError = useWalletStore((state) => state.error);
  const fetchBills = useWalletStore((state) => state.fetchBills);
  const expenses = useSplitBillStore((state) => state.expenses);
  const activityName = useSplitBillStore((state) => state.activityName);
  const people = useSplitBillStore((state) => state.people);

  const hasActiveBill =
    (activityName && activityName.trim().length > 0) ||
    expenses.length > 0 ||
    people.length > 0;

  const latestBills = [...savedBills]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const renderBills = () => {
    if (latestBills.length > 0) {
      return (
        <div className="divide-y divide-slate-100">
          {latestBills.map((bill) => (
            <SplitBillListCard key={bill.id} bill={bill} variant="row" />
          ))}
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Memuat split bill terbaru">
          {[0, 1, 2].map((i) => (
            <SplitBillRowSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (loadError) {
      return (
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
      );
    }

    return (
      <SectionMessage
        illustration={<EmptyReceiptSpot className="h-24 w-24" />}
        title="Belum ada split bill"
        description="Split bill yang kamu simpan bakal muncul di sini."
      />
    );
  };

  return (
    <div className={cn(MEMBER_PANEL_BLEED, "max-sm:pt-0")}>
      <h1 className="sr-only">Split bill</h1>
      <FlatSectionsProvider>
        <div className={cn("space-y-4", FLAT_GAP)}>
          {/* The draft in progress, or a way to start one */}
          {hasActiveBill ? <OngoingSplitBillCard /> : <AIScanEncourageBanner />}

          <SectionCard className="overflow-hidden">
            <SectionHeader
              title="Split bill terbaru"
              href={latestBills.length > 0 ? "/member/history" : undefined}
            />
            {renderBills()}
          </SectionCard>

          <div className="max-sm:!mt-3">
            <PromoBanner
              isCompact
              image="/img/promoBanner-split-later.jpg"
              titleHighlight="split bill belakangan"
              ctaText="Coba Split Later"
            />
          </div>
        </div>
      </FlatSectionsProvider>
    </div>
  );
}
