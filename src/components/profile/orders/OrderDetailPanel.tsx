"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import { HelpMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { Button } from "@/components/ui/Button";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { getOrder } from "@/lib/api/subscription";
import type { Order } from "@/lib/types/subscription";
import { cn, formatDate, formatToIDR } from "@/lib/utils";
import { CopyOrderId, OrderInfoRow, PaymentBreakdown } from "./OrderInfo";
import { getOrderName, getOrderTotal, OrderIcon, OrderStatusBadge } from "./orderDisplay";

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

const getSupportUrl = (orderId: string) =>
  `https://api.whatsapp.com/send?phone=6285559496968&text=Halo%20Admin%20SplitBill%20%F0%9F%91%8B%0ASaya%20ada%20kendala%20dengan%20pesanan%20dengan%20ID%3A%20${encodeURIComponent(orderId)}.%20Mohon%20bantuannya%20ya%20%F0%9F%99%8F`;

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-base font-bold text-foreground">{children}</h2>
);

const OrderDetailSkeleton = () => (
  <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat detail pesanan">
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <div className={cn("h-12 w-12 shrink-0 rounded-[8px]", PULSE)} />
        <div className="flex-1 space-y-2">
          <div className={cn("h-4 w-32 rounded-full", PULSE)} />
          <div className={cn("h-3 w-24 rounded-full", PULSE)} />
        </div>
        <div className={cn("h-5 w-14 rounded-full", PULSE)} />
      </div>
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <div className={cn("h-3 w-28 rounded-full", PULSE)} />
        <div className={cn("h-8 w-40 rounded-full", PULSE)} />
      </div>
    </SectionCard>
    {[3, 4].map((rows) => (
      <SectionCard key={rows} className="space-y-3 p-4">
        <div className={cn("h-4 w-36 rounded-full", PULSE)} />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex justify-between py-1">
            <div className={cn("h-3 w-24 rounded-full", PULSE)} />
            <div className={cn("h-3 w-28 rounded-full", PULSE)} />
          </div>
        ))}
      </SectionCard>
    ))}
  </div>
);

/** Package, what it costs, and the next step when there still is one. */
const OrderSummary = ({ order }: { order: Order }) => {
  const months = order.snapshot?.durationMonths;

  return (
    <SectionCard className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-slate-200/80 bg-slate-50">
          <OrderIcon type={order.type} className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="line-clamp-2 break-words text-lg font-bold text-foreground">{getOrderName(order)}</h1>
          <p className="text-xs text-muted-foreground">
            {months ? `Langganan ${months} bulan` : formatDate(order.createdAt)}
          </p>
        </div>
        {/* The pending message below already says so */}
        {order.status !== "pending" && <OrderStatusBadge status={order.status} />}
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs text-muted-foreground">
          {order.status === "paid" ? "Total dibayar" : "Total pembayaran"}
        </p>
        <p
          className={cn(
            "text-3xl font-bold tracking-tight tabular-nums",
            order.status === "paid" || order.status === "pending" ? "text-primary" : "text-muted-foreground",
          )}
        >
          {formatToIDR(getOrderTotal(order))}
        </p>
      </div>

      {order.status === "pending" && (
        <div className="space-y-3">
          <p className="rounded-sm bg-amber-100/70 px-3 py-2.5 text-xs text-amber-900">
            <span className="font-semibold">Belum dibayar.</span>{" "}
            {order.expiresAt ? `Bayar sebelum ${formatDate(order.expiresAt, true)}.` : "Selesaikan biar paketnya aktif."}
          </p>
          <Button asChild className="h-12 w-full font-bold shadow-none">
            <Link href={`/subscription/payment/${order.orderId}`}>Bayar sekarang</Link>
          </Button>
        </div>
      )}

      {(order.status === "expired" || order.status === "failed") && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {order.status === "expired"
              ? "Waktu bayarnya udah lewat. Kalau masih mau paket ini, buat pesanan baru."
              : "Pembayarannya gak berhasil. Coba buat pesanan baru."}
          </p>
          <Button asChild variant="outline" className="h-12 w-full border-slate-200 font-bold text-primary shadow-none">
            <Link href="/subscription">Lihat paket VIP</Link>
          </Button>
        </div>
      )}
    </SectionCard>
  );
};

const OrderDetail = ({ order }: { order: Order }) => {
  const benefits: string[] = order.snapshot?.benefits ?? [];

  return (
    <div className={cn("space-y-4", FLAT_GAP)}>
      <OrderSummary order={order} />

      <SectionCard className="space-y-3 p-4">
        <SectionTitle>Rincian pembayaran</SectionTitle>
        <PaymentBreakdown order={order} />
      </SectionCard>

      <SectionCard className="space-y-3 p-4">
        <SectionTitle>Info pesanan</SectionTitle>
        <CopyOrderId orderId={order.orderId} />
        <dl className="space-y-2.5 border-t border-slate-100 pt-3">
          {order.createdAt && <OrderInfoRow label="Dibuat">{formatDate(order.createdAt, true)}</OrderInfoRow>}
          {order.status === "paid" && order.paidAt && (
            <>
              <OrderInfoRow label="Dibayar">{formatDate(order.paidAt, true)}</OrderInfoRow>
              <OrderInfoRow label="Metode">QRIS</OrderInfoRow>
            </>
          )}
        </dl>
      </SectionCard>

      {benefits.length > 0 && (
        <SectionCard className="space-y-3 p-4">
          <SectionTitle>Keuntungan paket</SectionTitle>
          <ul className="space-y-2">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-sm text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden />
                <span className="min-w-0 break-words">{benefit}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      <SectionCard className="overflow-hidden">
        <a
          href={getSupportUrl(order.orderId)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <HelpMiniIcon className="h-7 w-7" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-foreground">Ada kendala?</span>
            <span className="block text-xs text-muted-foreground">Chat tim support lewat WhatsApp</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        </a>
      </SectionCard>
    </div>
  );
};

/** "notfound": no such order; "failed": it couldn't be loaded, so trying again may help. */
const OrderError = ({ kind, onRetry }: { kind: "notfound" | "failed"; onRetry: () => void }) => (
  <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
    <BillNotFoundSpot className="h-28 w-28" />
    <h1 className="mt-2 text-lg font-bold text-foreground">
      {kind === "notfound" ? "Pesanan gak ketemu" : "Gagal memuat pesanan"}
    </h1>
    <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
      {kind === "notfound"
        ? "Mungkin link-nya salah, atau pesanan ini dibuat dari akun lain."
        : "Cek koneksi internet kamu, lalu coba lagi."}
    </p>
    <div className="mt-5 w-full max-w-[300px]">
      {kind === "notfound" ? (
        <Button asChild className="h-12 w-full font-bold shadow-none">
          <Link href="/member/orders">Lihat semua pesanan</Link>
        </Button>
      ) : (
        <Button onClick={onRetry} className="h-12 w-full font-bold shadow-none">
          Coba lagi
        </Button>
      )}
    </div>
  </SectionCard>
);

export function OrderDetailPanel() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<"notfound" | "failed" | null>(null);
  /** Bumped by "Coba lagi" to load again. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    getOrder(id)
      .then((data) => {
        if (ignore) return;
        if (data) setOrder(data);
        else setError("notfound");
      })
      .catch((err) => {
        console.error("Failed to load order:", err);
        // 400 is what a malformed id gets
        if (!ignore) setError(err?.status === 404 || err?.status === 400 ? "notfound" : "failed");
      });
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const retry = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  return (
    <div className={cn("space-y-3", MEMBER_PANEL_BLEED)}>
      <PanelBackButton fallbackHref="/member/orders" />
      <FlatSectionsProvider>
        {error ? (
          <OrderError kind={error} onRetry={retry} />
        ) : order ? (
          <OrderDetail order={order} />
        ) : (
          <OrderDetailSkeleton />
        )}
      </FlatSectionsProvider>
    </div>
  );
}
