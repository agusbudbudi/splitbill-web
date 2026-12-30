"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import {
  getDefaultPlanId,
  SubscriptionList,
  SubscriptionListSkeleton,
} from "@/components/subscription/SubscriptionList";
import { VipMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FLAT_BACKDROP, FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import { NoticeBanner } from "@/components/ui/NoticeBanner";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { createOrder, getPublicSubscriptionPackages } from "@/lib/api/subscription";
import { getAccessToken } from "@/lib/auth/tokens";
import { trackSubscription } from "@/lib/gtag";
import { useAuthStore } from "@/lib/stores/authStore";
import type { SubscriptionPackage } from "@/lib/types/subscription";
import { cn, formatDate, formatToIDR } from "@/lib/utils";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";
import { useOrderStore } from "@/store/useOrderStore";

/**
 * Payment provider migration: while true, a notice sends people to WhatsApp and
 * the pay button is off. Set to false once payments work again.
 */
const IS_PAYMENT_PAUSED: boolean = true;

const SUPPORT_URL = `https://api.whatsapp.com/send?phone=6285559496968&text=${encodeURIComponent(
  "Halo Admin SplitBill, saya mau langganan VIP.",
)}`;

export default function SubscriptionClientPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setCurrentOrder = useOrderStore((state) => state.setCurrentOrder);
  /** null while loading */
  const [packages, setPackages] = useState<SubscriptionPackage[] | null>(null);
  const [hasError, setHasError] = useState(false);
  /** Bumped by "Coba lagi" to load again. */
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    trackSubscription.viewPlans();
  }, []);

  useEffect(() => {
    let ignore = false;
    getPublicSubscriptionPackages()
      .then((data) => {
        if (ignore) return;
        setPackages(data);
        setSelectedId(getDefaultPlanId(data));
      })
      .catch((err) => {
        console.error("Failed to load packages:", err);
        if (!ignore) setHasError(true);
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((n) => n + 1);
  };

  const selected = packages?.find((pkg) => pkg._id === selectedId);
  const isVip = user?.subscriptionStatus === "active";

  const handleBuy = async () => {
    if (!selected || IS_PAYMENT_PAUSED) return;
    if (!getAccessToken()) {
      router.push("/login?redirect=/subscription");
      return;
    }

    setIsProcessing(true);
    trackSubscription.initiateCheckout(selected._id);
    try {
      const order = await createOrder(selected._id, "subscription");
      setCurrentOrder(order);
      // Stays busy until the payment page replaces this one
      router.push(`/subscription/payment/${order.orderId}`);
    } catch (err) {
      toast.error((err instanceof Error && err.message) || "Gagal membuat pesanan. Coba lagi.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
      <Header
        title="Paket VIP"
        showBackButton
        onBack={() => (canGoBackInApp() ? router.back() : router.push("/"))}
      />

      <div className={cn("relative flex w-full max-w-[600px] flex-1 flex-col", FLAT_BACKDROP)}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary via-primary/80 to-transparent" />

        <main className="relative w-full px-4 pb-8 max-sm:pb-2">
          {IS_PAYMENT_PAUSED && (
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="-mx-4 block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-500"
            >
              {/* Solid fill: the usual translucent amber turns muddy on the blue */}
              <NoticeBanner
                title="Pembayaran lagi diperbarui"
                description="Buat sementara, langganan VIP lewat chat admin dulu ya."
                actionLabel="WhatsApp"
                actionChevron
                className="bg-amber-100 max-sm:bg-amber-100"
              />
            </a>
          )}
          <div className="flex items-center gap-3 px-1 py-4">
            <VipMiniIcon className="h-12 w-12 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white">
                {isVip ? "Perpanjang VIP kamu" : "Scan struk tanpa batas"}
              </h1>
              <p className="text-sm font-medium text-white">
                {isVip && user?.subscriptionExpiry
                  ? `Aktif sampai ${formatDate(user.subscriptionExpiry)}`
                  : IS_PAYMENT_PAUSED
                    ? "Pilih paket yang pas buat kamu"
                    : "Sekali bayar lewat QRIS"}
              </p>
            </div>
          </div>

          <FlatSectionsProvider>
            <div className={cn("space-y-3", FLAT_GAP)}>
              {/* Floats over the blue backdrop, so a Card, not a SectionCard */}
              <Card className="space-y-3 p-4 max-sm:!mb-3">
                <h2 id="plan-list-title" className="text-base font-bold text-foreground">
                  Pilih paket
                </h2>
                {hasError ? (
                  <SectionMessage
                    illustration={<BillNotFoundSpot className="h-24 w-24" />}
                    title="Gagal memuat paket"
                    description="Cek koneksi internet kamu, lalu coba lagi."
                    action={
                      <Button
                        variant="outline"
                        onClick={retry}
                        className="border-slate-200 text-primary shadow-none"
                      >
                        Coba lagi
                      </Button>
                    }
                  />
                ) : !packages ? (
                  <SubscriptionListSkeleton />
                ) : packages.length === 0 ? (
                  <SectionMessage
                    illustration={<EmptyReceiptSpot className="h-24 w-24" />}
                    title="Belum ada paket"
                    description="Paket VIP lagi disiapkan. Coba cek lagi nanti."
                  />
                ) : (
                  <SubscriptionList
                    packages={packages}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    disabled={isProcessing}
                  />
                )}
              </Card>

              {selected && (selected.benefits.length > 0 || selected.description) && (
                <SectionCard className="space-y-3 p-4">
                  <div className="space-y-0.5">
                    <h2 className="text-base font-bold text-foreground">Yang kamu dapat</h2>
                    {selected.description && (
                      <p className="break-words text-xs text-muted-foreground">{selected.description}</p>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {selected.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden />
                        <span className="min-w-0 break-words">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              )}
            </div>
          </FlatSectionsProvider>
        </main>

        {selected && (
          <div className="sticky bottom-0 z-40 mt-auto w-full bg-background px-4 pb-4 pb-safe pt-3 max-sm:border-t max-sm:border-slate-200/70 max-sm:bg-white">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-xs text-muted-foreground">{selected.name}</span>
              <span className="shrink-0 text-base font-bold text-foreground tabular-nums">
                {formatToIDR(selected.finalPrice)}
              </span>
            </div>
            <Button
              onClick={handleBuy}
              loading={isProcessing}
              disabled={IS_PAYMENT_PAUSED}
              className="h-14 w-full text-base font-bold"
            >
              {IS_PAYMENT_PAUSED
                ? "Pembayaran belum tersedia"
                : isProcessing
                  ? "Membuat pesanan..."
                  : "Lanjut bayar"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
