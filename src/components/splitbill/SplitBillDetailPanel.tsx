"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useWalletStore } from "@/store/useWalletStore";
import { Button } from "@/components/ui/Button";
import { BillSummary, BillSummaryHandle } from "@/components/splitbill/BillSummary";
import { ArrowLeft } from "lucide-react";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { ReviewBanner } from "@/components/splitbill/ReviewBanner";
import { AnimatePresence } from "framer-motion";
import { SocialReceiptPreviewBanner } from "@/components/splitbill/SocialReceiptPreviewBanner";
import { MonitorStatusButton } from "@/components/splitbill/MonitorStatusButton";
import { SplitBillAgainBanner } from "@/components/splitbill/SplitBillAgainBanner";
import { BillSummarySkeleton } from "@/components/splitbill/BillSummarySkeleton";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { cn } from "@/lib/utils";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";

/**
 * Mobile: the panel sits inside the member layout's px-4/py-4 container; this
 * bleeds a gray backdrop to the screen edges so the flat sections read as
 * native full-width blocks (same look as /history/split-bill/[id]).
 */
const MOBILE_BLEED = cn("max-sm:w-auto max-sm:-mx-4 max-sm:-my-4 max-sm:px-4 max-sm:py-3 max-sm:min-h-[calc(100dvh-var(--member-header-h)-var(--member-banner-h))]", FLAT_BACKDROP);
import { useBillCalculations } from "@/hooks/useBillCalculations";
import confetti from "canvas-confetti";

import { useAuthStore } from "@/lib/stores/authStore";
import { trackPublic } from "@/lib/gtag";

function SplitBillDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { savedBills } = useWalletStore();
  const { isAuthenticated } = useAuthStore();
  const id = params.id as string;
  const isNew = searchParams.get("new") === "true";

  const [showBanner, setShowBanner] = useState(false);
  const [bill, setBill] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  // "notfound": the bill doesn't exist (or was deleted); "failed": couldn't load it
  const [error, setError] = useState<"notfound" | "failed" | null>(null);

  useEffect(() => {
    if (isNew && !isLoading && bill) {
      setShowBanner(true);

      // Trigger Confetti Celebration
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min;

      const interval: ReturnType<typeof setInterval> = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          colors: ["#7c3aed", "#a78bfa", "#ddd6fe"],
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          colors: ["#7c3aed", "#a78bfa", "#ddd6fe"],
        });
      }, 250);
    }
  }, [isNew, isLoading, bill]);

  useEffect(() => {
    const loadBill = async () => {
      // 1. Try to find in store first (already loaded from list)
      const storeBill = savedBills.find((b) => b.id === id);
      if (storeBill) {
        setBill(storeBill);
        setIsLoading(false);
        return;
      }

      // 2. Fetch from API if not in store (direct link/refresh case)
      try {
        setIsLoading(true);
        const { splitBillApi, mapBackendToFrontend } = await import("@/lib/api/split-bills");
        const response = await splitBillApi.getById(id);
        // API may wrap record under response.data.record or response.record
        const record = response.data?.record || response.record;
        if (response.success && record) {
          const mappedBill = mapBackendToFrontend(record);
          setBill(mappedBill);
        } else {
          setError("notfound");
        }
      } catch (err) {
        console.error("Failed to fetch bill detail:", err);
        // The API client throws the backend message; a 404 reads "tidak ditemukan"
        const message = err instanceof Error ? err.message : "";
        setError(/tidak ditemukan|not found/i.test(message) ? "notfound" : "failed");
      } finally {
        setIsLoading(false);
      }
    };

    loadBill();
  }, [id, savedBills]);

  useEffect(() => {
    if (bill && !isAuthenticated) {
      trackPublic.openBill(id);
    }
  }, [bill, isAuthenticated, id]);

  if (isLoading) {
    return (
      // Skeleton shaped like the summary that's about to land
      <div className={cn("w-full max-w-[600px] mx-auto pt-3", MOBILE_BLEED)}>
        <p className="sr-only" role="status">Memuat detail split bill</p>
        <FlatSectionsProvider>
          <BillSummarySkeleton />
        </FlatSectionsProvider>
      </div>
    );
  }

  if (error || !bill) {
    return (
      <div className="w-full max-w-[600px] mx-auto flex flex-col items-center justify-center px-6 py-16 text-center">
        <BillNotFoundSpot className="mb-3 h-28 w-28" />
        <h1 className="text-lg font-bold text-foreground">
          {error === "failed" ? "Gagal memuat split bill" : "Split bill gak ketemu"}
        </h1>
        <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
          {error === "failed"
            ? "Cek koneksi internet kamu, lalu coba lagi."
            : "Link-nya mungkin salah, atau bill ini udah dihapus."}
        </p>
        <div className="mt-6 flex w-full max-w-[300px] flex-col gap-2">
          {error === "failed" && (
            <Button className="h-12 w-full font-bold" onClick={() => window.location.reload()}>
              Coba lagi
            </Button>
          )}
          <Button
            onClick={() => router.push("/member/history")}
            variant={error === "failed" ? "outline" : "default"}
            className={cn("h-12 w-full font-bold", error === "failed" && "border-slate-200 shadow-none")}
          >
            Ke daftar aktivitas
          </Button>
        </div>
      </div>
    );
  }

  return <SplitBillDetailView bill={bill} showBanner={showBanner} setShowBanner={setShowBanner} router={router} />;
}

// Separated so hooks (useBillCalculations) always run unconditionally
function SplitBillDetailView({
  bill,
  showBanner,
  setShowBanner,
  router,
}: {
  bill: any;
  showBanner: boolean;
  setShowBanner: (v: boolean) => void;
  router: any;
}) {
  const billSummaryRef = useRef<BillSummaryHandle>(null);
  const { paymentMethods: storePaymentMethods } = useWalletStore();

  const { balances, totalSpent, settlementInstructions, badges } = useBillCalculations({
    people: bill.people,
    expenses: bill.expenses,
    additionalExpenses: bill.additionalExpenses,
  });

  const effectivePaymentMethods = bill.paymentMethodSnapshots?.length
    ? bill.paymentMethodSnapshots
    : storePaymentMethods;

  const selectedMethods = effectivePaymentMethods.filter((m: any) =>
    (bill.selectedPaymentMethodIds || []).includes(m.id)
  );

  const [isSharingFromPreview, setIsSharingFromPreview] = useState(false);

  const handlePreviewShare = () => {
    setIsSharingFromPreview(true);
    billSummaryRef.current?.triggerShare();
    // Reset after a short window
    setTimeout(() => setIsSharingFromPreview(false), 4000);
  };

  const handleCopyLink = () => {
    billSummaryRef.current?.triggerShareText();
  };

  return (
    <div className={cn("w-full max-w-[600px] mx-auto space-y-4 max-sm:space-y-3", MOBILE_BLEED)}>
      <button
        onClick={() =>
          canGoBackInApp()
            ? router.back()
            : router.push("/member/history?tab=split-bill")
        }
        className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors group cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </span>
        Kembali
      </button>

      <div className="relative w-full flex-1 flex flex-col">
        {/* Content section — default background */}
        <main className="relative z-10 flex-1 flex flex-col">
          <FlatSectionsProvider>
          <div className="pt-3 max-sm:pt-0">
            <BillSummary ref={billSummaryRef} billData={bill} isPublic={false} hideShareActions hideMonitorButton />
          </div>

          {/* Share + follow-ups */}
          <div className={cn("space-y-3 pt-3 pb-8 max-sm:pt-2", FLAT_GAP)}>
                <SectionCard className="space-y-3 p-4">
                <div className="space-y-0.5 px-1">
                  <h2 className="text-base font-bold text-foreground">Bagikan ke teman</h2>
                  <p className="text-xs text-muted-foreground">
                    Kirim gambar rincian atau link-nya ke grup, biar semua tau harus bayar berapa.
                  </p>
                </div>
                <SocialReceiptPreviewBanner
                  activityName={bill.activityName}
                  people={bill.people}
                  totalSpent={totalSpent}
                  settlementInstructions={settlementInstructions}
                  balances={balances}
                  badges={badges}
                  selectedMethods={selectedMethods}
                  expenses={bill.expenses}
                  additionalExpenses={bill.additionalExpenses}
                  onShareClick={handlePreviewShare}
                  onCopyLink={handleCopyLink}
                  isSharing={isSharingFromPreview}
                />
                </SectionCard>

                <SectionCard className="overflow-hidden p-0">
                  <MonitorStatusButton
                    billId={bill.id}
                    activityName={bill.activityName}
                    settlementInstructions={settlementInstructions}
                    selectedPaymentMethodIds={bill.selectedPaymentMethodIds || []}
                  />
                </SectionCard>

                <SplitBillAgainBanner className="max-sm:!mt-3" />
          </div>
          </FlatSectionsProvider>
        </main>
      </div>

      <AnimatePresence>
        {showBanner && <ReviewBanner onClose={() => setShowBanner(false)} />}
      </AnimatePresence>
    </div>
  );
}

export function SplitBillDetailPanel() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[600px] mx-auto flex items-center justify-center py-20">
          <LoadingIndicator />
        </div>
      }
    >
      <SplitBillDetailContent />
    </Suspense>
  );
}
