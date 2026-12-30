"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CopyOrderId, OrderInfoRow } from "@/components/profile/orders/OrderInfo";
import { getOrderName, getOrderTotal } from "@/components/profile/orders/orderDisplay";
import { AnimatedCheckmark } from "@/components/ui/AnimatedCheckmark";
import { Button } from "@/components/ui/Button";
import { FLAT_GAP, FlatSectionsProvider, SectionCard } from "@/components/ui/SectionCard";
import type { Order } from "@/lib/types/subscription";
import { cn, formatDate, formatToIDR } from "@/lib/utils";

/** The payment came in and the package is active. */
export function PaymentSuccess({ order }: { order: Order }) {
  useEffect(() => {
    import("canvas-confetti").then((confetti) => {
      confetti.default({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#7c3aed", "#a78bfa", "#f5f3ff"],
        disableForReducedMotion: true,
      });
    });
  }, []);

  return (
    <FlatSectionsProvider>
      <div className={cn("space-y-3", FLAT_GAP)}>
        <SectionCard className="flex flex-col items-center px-6 pb-6 pt-10 text-center">
          <AnimatedCheckmark className="mb-6" />
          <h1 className="text-lg font-bold text-foreground">Pembayaran berhasil</h1>
          <p className="mt-1 max-w-[300px] break-words text-sm text-muted-foreground">
            {getOrderName(order)} kamu udah aktif.
          </p>
          <div className="mt-6 w-full max-w-[300px] space-y-3">
            <Button asChild className="h-12 w-full font-bold">
              <Link href="/split-bill?step=1">Mulai split bill</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 w-full border-slate-200 font-bold text-primary shadow-none">
              <Link href={`/member/orders/${order.orderId}`}>Lihat detail pesanan</Link>
            </Button>
          </div>
        </SectionCard>

        <SectionCard className="space-y-3 p-4">
          <h2 className="text-base font-bold text-foreground">Ringkasan pembayaran</h2>
          <dl className="space-y-2.5">
            {order.paidAt && <OrderInfoRow label="Dibayar">{formatDate(order.paidAt, true)}</OrderInfoRow>}
            <OrderInfoRow label="Metode">QRIS</OrderInfoRow>
            <div className="border-t border-slate-100 pt-2.5">
              <OrderInfoRow label="Total dibayar">
                <span className="font-bold">{formatToIDR(getOrderTotal(order))}</span>
              </OrderInfoRow>
            </div>
          </dl>
          <div className="border-t border-slate-100 pt-3">
            <CopyOrderId orderId={order.orderId} />
          </div>
        </SectionCard>
      </div>
    </FlatSectionsProvider>
  );
}
