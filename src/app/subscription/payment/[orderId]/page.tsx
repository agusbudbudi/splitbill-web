"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { Header } from "@/components/layout/Header";
import { PaymentSuccess } from "@/components/subscription/PaymentSuccess";
import { QrisPayment } from "@/components/subscription/QrisPayment";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FLAT_BACKDROP } from "@/components/ui/SectionCard";
import { getOrder } from "@/lib/api/subscription";
import type { Order } from "@/lib/types/subscription";
import { cn } from "@/lib/utils";
import { canGoBackInApp } from "@/lib/utils/navigationHistory";
import { useOrderStore } from "@/store/useOrderStore";

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

const PaymentSkeleton = () => (
  <Card className="p-4" aria-busy="true" aria-label="Memuat pembayaran">
    <div className="space-y-2">
      <div className={cn("h-3 w-28 rounded-full", PULSE)} />
      <div className={cn("h-8 w-40 rounded-full", PULSE)} />
      <div className={cn("h-3 w-24 rounded-full", PULSE)} />
    </div>
    <div className="mt-4 flex flex-col items-center border-t border-slate-100 pt-4">
      <div className={cn("mb-3 h-6 w-20 rounded-full", PULSE)} />
      <div className={cn("aspect-square w-full max-w-[240px] rounded-sm", PULSE)} />
      <div className={cn("mt-4 h-3 w-48 rounded-full", PULSE)} />
    </div>
    <div className={cn("mt-4 h-12 w-full rounded-sm", PULSE)} />
  </Card>
);

const PaymentMessage = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) => (
  <Card className="flex flex-col items-center px-6 py-10 text-center">
    <BillNotFoundSpot className="h-28 w-28" />
    <h1 className="mt-2 text-lg font-bold text-foreground">{title}</h1>
    <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">{description}</p>
    <div className="mt-5 w-full max-w-[300px] space-y-3">
      {action}
      <Button asChild variant="outline" className="h-12 w-full border-slate-200 font-bold text-primary shadow-none">
        <Link href="/member/orders">Lihat semua pesanan</Link>
      </Button>
    </div>
  </Card>
);

const PickPlanButton = () => (
  <Button asChild className="h-12 w-full font-bold">
    <Link href="/subscription">Lihat paket VIP</Link>
  </Button>
);

export default function PaymentPage() {
  const { orderId } = useParams();
  const router = useRouter();
  const cachedOrder = useOrderStore((state) => state.currentOrder);
  const [order, setOrder] = useState<Order | null>(
    cachedOrder?.orderId === orderId ? cachedOrder : null,
  );
  /** Only shown while there is no order: a failed poll must not hide the QR code. */
  const [error, setError] = useState<"notfound" | "failed" | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const fetchOrder = useCallback(() => {
    getOrder(orderId as string)
      .then((data) => {
        setOrder(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Failed to load order:", err);
        setError(err?.status === 404 || err?.status === 400 ? "notfound" : "failed");
      });
  }, [orderId]);

  // Initial fetch and polling
  useEffect(() => {
    fetchOrder();

    const interval = setInterval(() => {
      if (order?.status === "pending") {
        fetchOrder();
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [fetchOrder, order?.status]);

  // Countdown timer
  useEffect(() => {
    if (!order?.expiresAt || order.status !== "pending") return;
    const expiry = new Date(order.expiresAt).getTime();

    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= expiry) {
        clearInterval(timer);
        fetchOrder(); // Final refresh to update status to expired
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [order?.expiresAt, order?.status, fetchOrder]);

  /** Seconds left to pay, or null when the order has no deadline. */
  const timeLeft = order?.expiresAt
    ? Math.max(0, Math.floor((new Date(order.expiresAt).getTime() - now) / 1000))
    : null;

  const retry = () => {
    setError(null);
    fetchOrder();
  };

  const renderContent = () => {
    if (!order) {
      if (!error) return <PaymentSkeleton />;
      return error === "notfound" ? (
        <PaymentMessage
          title="Pesanan gak ketemu"
          description="Mungkin link-nya salah, atau pesanan ini dibuat dari akun lain."
          action={<PickPlanButton />}
        />
      ) : (
        <PaymentMessage
          title="Gagal memuat pembayaran"
          description="Cek koneksi internet kamu, lalu coba lagi."
          action={
            <Button onClick={retry} className="h-12 w-full font-bold">
              Coba lagi
            </Button>
          }
        />
      );
    }

    switch (order.status) {
      case "paid":
        return <PaymentSuccess order={order} />;
      case "expired":
        return (
          <PaymentMessage
            title="Waktu bayarnya udah lewat"
            description="Kalau masih mau paket ini, buat pesanan baru."
            action={<PickPlanButton />}
          />
        );
      case "failed":
        return (
          <PaymentMessage
            title="Pembayaran gak berhasil"
            description="Coba buat pesanan baru."
            action={<PickPlanButton />}
          />
        );
      default:
        return <QrisPayment order={order} timeLeft={timeLeft} />;
    }
  };

  const isPaid = order?.status === "paid";

  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
      <Header
        title="Pembayaran"
        // Once paid, going back would land on the plan picker
        showBackButton={!isPaid}
        onBack={() => (canGoBackInApp() ? router.back() : router.push("/member/orders"))}
      />
      <div className={cn("relative flex w-full max-w-[600px] flex-1 flex-col", FLAT_BACKDROP)}>
        {!isPaid && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary via-primary/80 to-transparent" />
        )}
        <main className={cn("relative w-full px-4 pb-8 pt-3", isPaid && "max-sm:pt-0")}>{renderContent()}</main>
      </div>
    </div>
  );
}
