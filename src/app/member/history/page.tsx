"use client";

import React from "react";
import { HistoryTab, HistoryTabSkeleton } from "@/components/wallet/HistoryTab";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED } from "@/components/ui/SectionCard";
import { trackGeneral } from "@/lib/gtag";
import { cn } from "@/lib/utils";

export default function MemberV2HistoryPage() {
  React.useEffect(() => {
    trackGeneral.viewHistory();
  }, []);

  return (
    <div className={cn("w-full max-w-[600px] mx-auto", MEMBER_PANEL_BLEED, "max-sm:pt-0")}>
      <h1 className="sr-only">Aktivitas</h1>
      <FlatSectionsProvider>
        <div className={cn("space-y-4", FLAT_GAP)}>
          <React.Suspense fallback={<HistoryTabSkeleton />}>
            <HistoryTab />
          </React.Suspense>
        </div>
      </FlatSectionsProvider>
    </div>
  );
}
