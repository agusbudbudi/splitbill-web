"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useWalletStore } from "@/store/useWalletStore";
import { Button } from "@/components/ui/Button";
import { BillSummary, BillSummaryHandle } from "@/components/splitbill/BillSummary";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { SplitBillAgainBanner } from "@/components/splitbill/SplitBillAgainBanner";
import { BillSummarySkeleton } from "@/components/splitbill/BillSummarySkeleton";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { cn } from "@/lib/utils";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { ReviewBanner } from "@/components/splitbill/ReviewBanner";
import { AnimatePresence } from "framer-motion";
import { SocialReceiptPreviewBanner } from "@/components/splitbill/SocialReceiptPreviewBanner";
import { MonitorStatusButton } from "@/components/splitbill/MonitorStatusButton";
import { PublicBillAcquisitionCta } from "@/components/splitbill/PublicBillAcquisitionCta";
import { useBillCalculations } from "@/hooks/useBillCalculations";
import confetti from "canvas-confetti";

import { useAuthStore } from "@/lib/stores/authStore";
import { trackPublic } from "@/lib/gtag";

function SplitBillDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { savedBills } = useWalletStore();
  const { isAuthenticated, isInitialized, user } = useAuthStore();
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

      // Drop ?new=true once the celebration is over, so a refresh or a copied
      // URL doesn't replay the confetti and the "Baru" badge
      const clearNewParam = setTimeout(() => {
        router.replace(`/history/split-bill/${id}`, { scroll: false });
      }, 3500);

      // Confetti is pure decoration: skip it for reduced-motion users
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => clearTimeout(clearNewParam);
      }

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
      return () => {
        clearInterval(interval);
        clearTimeout(clearNewParam);
      };
    }
  }, [isNew, isLoading, bill, router, id]);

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
    // Auth starts out false until initialize() resolves; without this wait,
    // logged-in users opening a direct link count as public opens.
    if (bill && isInitialized && !isAuthenticated) {
      trackPublic.openBill(id);
    }
  }, [bill, isInitialized, isAuthenticated, id]);

  if (isLoading) {
    // Skeleton of the real page (header, gradient, floating summary card, flat
    // sections), so the content lands in place instead of after a spinner
    return (
      <div className="w-full max-w-[600px] min-h-screen flex flex-col relative bg-background">
        <Header
          title="Detail Split Bill"
          showBackButton
          onBack={() => router.push(isAuthenticated ? "/member/history?tab=split-bill" : "/")}
        />
        <div className={cn("relative w-full flex-1 flex flex-col", FLAT_BACKDROP)}>
          <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary via-primary/50 to-transparent pointer-events-none z-0" />
          <main className="relative z-10 px-3 pt-3 pb-8 max-sm:px-4">
            <p className="sr-only" role="status">Memuat detail split bill</p>
            <FlatSectionsProvider>
              <BillSummarySkeleton floatingHeader />
            </FlatSectionsProvider>
          </main>
        </div>
      </div>
    );
  }

  if (error || !bill) {
    const failed = error === "failed";
    return (
      <div className="w-full max-w-[600px] min-h-screen flex flex-col bg-background">
        <Header
          title="Detail Split Bill"
          showBackButton
          onBack={() => router.push(isAuthenticated ? "/member/history?tab=split-bill" : "/")}
        />
        <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <BillNotFoundSpot className="mb-3 h-28 w-28" />
          <h1 className="text-lg font-bold text-foreground">
            {failed ? "Gagal memuat split bill" : "Split bill gak ketemu"}
          </h1>
          <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
            {failed
              ? "Cek koneksi internet kamu, lalu coba lagi."
              : "Link-nya mungkin salah, atau bill ini udah dihapus sama pembuatnya."}
          </p>
          <div className="mt-6 flex w-full max-w-[300px] flex-col gap-2">
            {failed ? (
              <Button className="h-12 w-full font-bold" onClick={() => window.location.reload()}>
                Coba lagi
              </Button>
            ) : (
              <Button
                className="h-12 w-full font-bold"
                onClick={() => router.push(isAuthenticated ? "/member/history?tab=split-bill" : "/")}
              >
                {isAuthenticated ? "Ke riwayat split bill" : "Ke beranda"}
              </Button>
            )}
            <Button
              variant="outline"
              className="h-12 w-full border-slate-200 font-bold shadow-none"
              onClick={() =>
                failed
                  ? router.push(isAuthenticated ? "/member/history?tab=split-bill" : "/")
                  : router.push("/split-bill")
              }
            >
              {failed
                ? isAuthenticated ? "Ke riwayat split bill" : "Ke beranda"
                : "Bikin split bill baru"}
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // A bill is "public" if the user is not logged in
  const isPublic = !isAuthenticated;

  // Stricter than isPublic: a logged-in friend opening a shared link is not the
  // owner, so they get the acquisition CTA too. ownerId decides when present:
  // savedBills survives logout, so on a shared device it can hold someone else's
  // bills. It's only the fallback for entries persisted before ownerId existed.
  const isOwner =
    isAuthenticated &&
    (bill.ownerId
      ? bill.ownerId === user?.id || bill.ownerId === user?._id
      : savedBills.some((b) => b.id === id));

  return (
    <SplitBillDetailView
      bill={bill}
      isPublic={isPublic}
      // Auth starts out false until initialize() resolves; wait so owners don't
      // see a flash of the acquisition copy on a direct load.
      ctaVariant={!isInitialized ? null : isOwner ? "owner" : "acquisition"}
      showBanner={showBanner}
      setShowBanner={setShowBanner}
      isAuthenticated={isAuthenticated}
      router={router}
    />
  );
}

// Separated so hooks (useBillCalculations) always run unconditionally
function SplitBillDetailView({
  bill,
  isPublic,
  ctaVariant,
  showBanner,
  setShowBanner,
  isAuthenticated,
  router,
}: {
  bill: any;
  isPublic: boolean;
  ctaVariant: "owner" | "acquisition" | null;
  showBanner: boolean;
  setShowBanner: (v: boolean) => void;
  isAuthenticated: boolean;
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
    <div className="w-full max-w-[600px] min-h-screen flex flex-col relative bg-background">
      <Header
        title="Detail Split Bill"
        showBackButton
        onBack={() => router.push(isAuthenticated ? "/member/history?tab=split-bill" : "/")}
      />

      <div className={cn("relative w-full flex-1 flex flex-col", FLAT_BACKDROP)}>
        {/* Gradient background */}
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary via-primary/50 to-transparent pointer-events-none z-0" />

        {/* Content section — default background */}
        <main className="relative z-10 flex-1 flex flex-col">
          {/* Mobile: native-style flat sections like split bill step 4, except
              the summary card on top, which floats over the gradient. px-4 is
              what the flat sections cancel to bleed edge to edge. */}
          <div className="px-3 pt-3 space-y-3 max-sm:px-4">
            {ctaVariant === "acquisition" && (
              <PublicBillAcquisitionCta billId={bill.id} people={bill.people} placement="top" />
            )}
            <FlatSectionsProvider>
              <BillSummary ref={billSummaryRef} billData={bill} isPublic={isPublic} hideShareActions hideMonitorButton floatingHeader />
            </FlatSectionsProvider>
          </div>

          {/* Share + follow-ups, same flat sections as the summary above */}
          <div className="px-3 pt-3 pb-8 max-sm:px-4 max-sm:pt-2">
            <FlatSectionsProvider>
              <div className={cn("space-y-3", FLAT_GAP)}>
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

                {!isPublic && (
                  <SectionCard className="overflow-hidden p-0">
                    <MonitorStatusButton
                      billId={bill.id}
                      activityName={bill.activityName}
                      settlementInstructions={settlementInstructions}
                      selectedPaymentMethodIds={bill.selectedPaymentMethodIds || []}
                    />
                  </SectionCard>
                )}

                {ctaVariant === "acquisition" && (
                  <PublicBillAcquisitionCta billId={bill.id} people={bill.people} placement="bottom" />
                )}

                {ctaVariant === "owner" && <SplitBillAgainBanner className="max-sm:!mt-3" />}
              </div>
            </FlatSectionsProvider>
          </div>
        </main>
      </div>

      <AnimatePresence>
        {showBanner && <ReviewBanner onClose={() => setShowBanner(false)} />}
      </AnimatePresence>

      <Footer />
    </div>
  );
}

export default function SplitBillDetailPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center relative">
      <Suspense
        fallback={
          <div className="min-h-screen bg-background flex items-center justify-center">
            <LoadingIndicator />
          </div>
        }
      >
        <SplitBillDetailContent />
      </Suspense>
    </div>
  );
}
