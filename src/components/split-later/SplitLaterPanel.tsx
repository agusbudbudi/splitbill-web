"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { SplitLaterMiniIcon, HelpMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { SplitBillRowSkeleton } from "@/components/splitbill/SplitBillListCard";
import { Button } from "@/components/ui/Button";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { SectionNavRow } from "@/components/ui/SectionNavRow";
import { useSplitLaterStore } from "@/store/useSplitLaterStore";
import { cn } from "@/lib/utils";
import { BucketRow } from "./BucketRow";

/** Start a new one, the ones already there, and how it works. */
export function SplitLaterSections({ basePath }: { basePath: string }) {
  const { buckets, isLoaded, loadError, getBucketStats, fetchBuckets, migrateLegacyBuckets } = useSplitLaterStore();

  useEffect(() => {
    migrateLegacyBuckets().finally(() => fetchBuckets());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderBuckets = () => {
    if (buckets.length > 0) {
      return (
        <div className="divide-y divide-slate-100">
          {buckets.map((bucket) => (
            <BucketRow
              key={bucket.id}
              bucket={bucket}
              stats={getBucketStats(bucket.id)}
              href={`${basePath}/${bucket.id}`}
            />
          ))}
        </div>
      );
    }

    if (loadError) {
      return (
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title="Gagal memuat Split Later"
          description="Cek koneksi internet kamu, lalu coba lagi."
          action={
            <Button
              variant="outline"
              onClick={() => fetchBuckets()}
              className="border-slate-200 text-primary shadow-none"
            >
              Coba lagi
            </Button>
          }
        />
      );
    }

    if (!isLoaded) {
      return (
        <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Memuat Split Later">
          {[0, 1, 2].map((i) => (
            <SplitBillRowSkeleton key={i} />
          ))}
        </div>
      );
    }

    return (
      <SectionMessage
        illustration={<EmptyReceiptSpot className="h-24 w-24" />}
        title="Belum ada Split Later"
        description="Yang kamu buat bakal muncul di sini, lengkap sama struknya."
      />
    );
  };

  return (
    <FlatSectionsProvider>
      <div className={cn("space-y-4", FLAT_GAP)}>
        <SectionCard className="space-y-4 p-4">
          <div className="flex items-center gap-3">
            <SplitLaterMiniIcon className="h-12 w-12 shrink-0" hue="amber" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-foreground">Kumpulin struk, split nanti</h2>
              <p className="text-xs text-muted-foreground">Pas buat liburan atau acara yang struknya banyak.</p>
            </div>
          </div>
          <Button asChild className="h-12 w-full font-bold shadow-none">
            <Link href="/split-later?step=1">Buat Split Later</Link>
          </Button>
        </SectionCard>

        <SectionCard className="overflow-hidden">
          <div className="flex h-[52px] items-center justify-between gap-3 px-4 pb-1 pt-4">
            <h2 className="text-base font-bold text-foreground">Split Later kamu</h2>
            {buckets.length > 0 && (
              <span className="text-xs font-semibold text-muted-foreground">{buckets.length} acara</span>
            )}
          </div>
          {renderBuckets()}
        </SectionCard>

        <SectionNavRow
          href="/split-later/cara-pakai"
          icon={<HelpMiniIcon className="h-9 w-9 shrink-0" hue="blue" />}
          title="Cara pakai Split Later"
          description="Dari foto struk sampai tau siapa bayar siapa"
        />
      </div>
    </FlatSectionsProvider>
  );
}

export function SplitLaterPanel() {
  return (
    <div className={cn("mx-auto w-full max-w-[600px]", MEMBER_PANEL_BLEED, "max-sm:pt-0")}>
      <h1 className="sr-only">Split Later</h1>
      <SplitLaterSections basePath="/member/split-later" />
    </div>
  );
}
